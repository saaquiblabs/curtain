// Every screen Curtain knows about: its brightness, and whether it's off.
//
// Two ways to switch a screen off:
// - Quick off (blackedOut): the screen fades to black in a quarter of a second, a black cover
//   blocks clicks, and the backlight goes down. Instant, no flash; windows stay where they are.
// - Disconnect (curtained; "Unplug" before #25): macOS treats the screen as unplugged, so windows
//   move to another screen and the monitor sleeps. macOS blanks every screen for a moment while it
//   rearranges them; Curtain fades out first and back in after (0.15 s each, the owner's pick on
//   #22), so it reads as a blink rather than a glitch.

import AppKit
import CoreGraphics
import ServiceManagement
import os

final class Screen: ObservableObject, Identifiable {
  enum Control { case apple, ddc, software }

  let id: CGDirectDisplayID
  let uuid: String
  let name: String
  let isBuiltin: Bool
  @Published fileprivate(set) var control: Control
  fileprivate let ddc: CFTypeRef?
  fileprivate var ddcMax: UInt16 = 100
  /// The monitor's DDC brightness when Curtain found it, and whether a write has been seen to land.
  fileprivate var ddcAtLaunch: UInt16?
  fileprivate var ddcVerified = false
  /// Curtain's own recent brightness writes, so macOS reporting them back isn't taken as news.
  fileprivate var echo = BrightnessEcho()
  /// The screen's own calibrated colour curve (from its ColorSync profile). Software dimming
  /// scales this curve, so colours stay true; writing a plain curve shifted them blue.
  fileprivate var calibration: Curve?

  @Published var brightness: Double = 1
  /// Unplugged: macOS treats it as disconnected.
  @Published var curtained = false
  /// Quick off: black and covered, still connected.
  @Published var blackedOut = false
  var isOff: Bool { curtained || blackedOut }
  /// Where it sits in the desk arrangement (CGDisplayBounds, points), for the desk map (#24).
  /// While it's unplugged macOS no longer lists it, so its last place is kept, moving along with
  /// the screens that stayed.
  @Published var bounds: CGRect = .zero

  fileprivate init(id: CGDirectDisplayID, uuid: String, name: String, isBuiltin: Bool, control: Control, ddc: CFTypeRef?) {
    self.id = id; self.uuid = uuid; self.name = name; self.isBuiltin = isBuiltin; self.control = control; self.ddc = ddc
  }

  private static var previews: UInt32 = 0

  /// A made-up screen for drawing the menu (Tools/render-menu). Not connected to any display.
  static func preview(name: String, isBuiltin: Bool, control: Control, brightness: Double,
                      blackedOut: Bool = false, curtained: Bool = false, bounds: CGRect = .zero) -> Screen {
    previews += 1
    let screen = Screen(id: CGDirectDisplayID(0xC0DE_0000 + previews), uuid: "preview-\(previews)", name: name,
                        isBuiltin: isBuiltin, control: control, ddc: nil)
    screen.brightness = brightness
    screen.blackedOut = blackedOut
    screen.curtained = curtained
    screen.bounds = bounds
    return screen
  }

  /// Software dimming can't go to zero or the screen looks switched off without being off.
  var minimum: Double { control == .software ? 0.15 : 0 }
}

final class Screens: ObservableObject {
  static let shared = Screens()

  @Published private(set) var all: [Screen] = []
  @Published var notice: String?
  /// Called just before Disconnect takes a screen away (disconnecting true) or Reconnect brings it
  /// back (false), with its id, while the menu and pointer are still where you left them (#25:
  /// the menu remembers that spot for Reconnect, and stays open through the change).
  var willReconfigure: ((CGDirectDisplayID, _ disconnecting: Bool) -> Void)?
  /// Called after Turn off (the button or ⌃⌥C) with the screens it just turned off, so the Turn
  /// back on banner can show (#27).
  var didTurnOff: (([CGDirectDisplayID]) -> Void)?

  @Published var followMac: Bool { didSet { defaults.set(followMac, forKey: "followMac"); updateFollowTimer() } }
  @Published var openAtLogin: Bool {
    didSet {
      guard openAtLogin != (SMAppService.mainApp.status == .enabled) else { return }
      do { try openAtLogin ? SMAppService.mainApp.register() : SMAppService.mainApp.unregister() } catch {
        notice = "Couldn't change Open at Login: \(error.localizedDescription)"
      }
    }
  }

  private let defaults = UserDefaults.standard
  /// The Mac it runs on (MacHardware), or nothing at all for made-up screens (PreviewHardware).
  private let hardware: Hardware
  /// Only a started set finds screens and follows macOS's changes (`start()`); a made-up one never is.
  private var started = false
  private let ddcQueue = DispatchQueue(label: "curtain.ddc", qos: .userInitiated)
  private var pendingDDC: [CGDirectDisplayID: UInt16] = [:]
  private var followTimer: Timer?
  private var lastMacBrightness: Float = -1
  private var refreshScheduled = false
  /// Apple screens macOS reports brightness changes for (registered once per display).
  private var hearing: Set<CGDirectDisplayID> = []

  /// Unplugged screens (UUID → display ID): kept unplugged through sleep and unlock, and
  /// plugged back in at the next launch if Curtain didn't get to do it on the way out.
  private var curtained: [String: Int] {
    get { hardware.remembered }
    set { hardware.remembered = newValue }
  }
  /// Screens that are off right now. macOS forgets them while they're off, so we keep them here.
  private var offScreens: [CGDirectDisplayID: Screen] = [:]
  /// Black windows covering quick-off screens, and running gamma fades.
  private var covers: [CGDirectDisplayID: NSWindow] = [:]
  private var fades: [CGDirectDisplayID: Timer] = [:]

  private init() {
    hardware = MacHardware()
    followMac = defaults.bool(forKey: "followMac")
    openAtLogin = SMAppService.mainApp.status == .enabled
  }

  /// A made-up set of screens (Tools/render-menu, Tests/never-dark, Tests/menu-panel), on
  /// PreviewHardware: it doesn't read, dim or rearrange any real display, or touch saved settings.
  init(preview screens: [Screen]) {
    let preview = PreviewHardware()
    hardware = preview
    followMac = false
    openAtLogin = false
    all = screens
    preview.displays = Set(screens.filter { !$0.curtained }.map(\.id))
  }

  /// Swaps a made-up set's screens, as a monitor plugged in or out would (Tests/menu-panel,
  /// Tests/never-dark), then does what `refresh()` does after any change (`settle()`).
  /// Only for sets made with `init(preview:)`.
  func replacePreview(with screens: [Screen]) {
    (hardware as? PreviewHardware)?.displays = Set(screens.filter { !$0.curtained }.map(\.id))
    all = screens
    settle()
  }

  /// The desk as the rules see it (Sources/Screens/Desk.swift).
  var desk: Desk {
    Desk(seats: all.map { Desk.Seat(id: $0.id, uuid: $0.uuid, isBuiltin: $0.isBuiltin, blackedOut: $0.blackedOut, curtained: $0.curtained) },
         shown: hardware.shown())
  }

  func start() {
    started = true
    // Every launch starts with all screens on. A screen left unplugged by a crash or force quit
    // isn't listed by macOS any more, so plug it back in by its remembered ID.
    let online = MacHardware.list(CGGetOnlineDisplayList)
    let lost = curtained.values.map(CGDirectDisplayID.init).filter { !online.contains($0) }
    if !lost.isEmpty { _ = hardware.configure(lost, enabled: true, fade: false) {} }
    curtained = [:]
    refresh()
    CGDisplayRegisterReconfigurationCallback({ _, flags, _ in
      guard !flags.contains(.beginConfigurationFlag) else { return }
      DispatchQueue.main.async {
        // A screen gone may have been the last one you could see: check now, not after the wait
        // that gathers a burst of changes into one (#29). The later refresh still runs.
        if flags.contains(.removeFlag) { Screens.shared.refresh() }
        Screens.shared.scheduleRefresh()
      }
    }, nil)
    // macOS reports a screen going off, but not always one coming back on (after wake or unlock
    // it can quietly switch a curtained screen back on), so check again at each of those moments.
    let later = { (_: Notification) in DispatchQueue.main.asyncAfter(deadline: .now() + 2) { Screens.shared.refresh() } }
    let workspace = NSWorkspace.shared.notificationCenter
    for name in [NSWorkspace.didWakeNotification, NSWorkspace.screensDidWakeNotification, NSWorkspace.sessionDidBecomeActiveNotification] {
      workspace.addObserver(forName: name, object: nil, queue: .main, using: later)
    }
    DistributedNotificationCenter.default().addObserver(forName: Notification.Name("com.apple.screenIsUnlocked"), object: nil, queue: .main, using: later)
    NotificationCenter.default.addObserver(forName: NSApplication.didChangeScreenParametersNotification, object: nil, queue: .main) { _ in
      Screens.shared.scheduleRefresh()
    }
    updateFollowTimer()
  }

  // MARK: Discovering screens

  private func scheduleRefresh() {
    guard started, !refreshScheduled else { return }
    refreshScheduled = true
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) { self.refreshScheduled = false; self.refresh() }
  }

  func refresh() {
    guard started else { return }
    let online = MacHardware.list(CGGetOnlineDisplayList).filter {
      CGDisplayMirrorsDisplay($0) == kCGNullDirectDisplay
        && !Desk.isPlaceholder(vendor: CGDisplayVendorNumber($0), model: CGDisplayModelNumber($0))
    }
    Self.log.info("refresh: \(Self.describe(MacHardware.list(CGGetOnlineDisplayList)), privacy: .public)")
    for id in online { offScreens[id] = nil } // macOS turned it back on; settle() decides
    hearing.formIntersection(online + Array(offScreens.keys)) // a screen that comes back is heard afresh
    let existing = Dictionary(all.map { ($0.id, $0) }, uniquingKeysWith: { a, _ in a })
    let ddc = DDC.services(for: online.filter { CGDisplayIsBuiltin($0) == 0 && existing[$0] == nil })
    // macOS moves the origin when the main screen goes: unplugged screens' last places move with
    // a screen that stayed, so their outlines keep their side on the desk map.
    if let anchor = online.lazy.compactMap({ existing[$0] }).first(where: { !$0.bounds.isEmpty }) {
      let now = CGDisplayBounds(anchor.id)
      for (id, screen) in offScreens where !online.contains(id) {
        screen.bounds = DeskLayout.moved(screen.bounds, anchorWas: anchor.bounds, anchorIs: now)
      }
    }
    var screens: [Screen] = []
    for id in online {
      if let screen = existing[id] {
        screen.bounds = CGDisplayBounds(id)
        screen.curtained = false
        // Display changes can reset colour curves and move screens: put dimming and covers back.
        if fades[id] == nil { applyGamma(screen) }
        if screen.blackedOut { showCover(screen) }
        if screen.control == .apple, !screen.isOff { readBrightness(screen) } // in case a report was missed
        screens.append(screen)
      } else {
        screens.append(makeScreen(id, ddc: ddc[id]))
      }
    }
    for (id, screen) in offScreens where !online.contains(id) { screen.curtained = true; screens.append(screen) }
    all = screens.sorted { ($0.isBuiltin ? 0 : 1, $0.id) < ($1.isBuiltin ? 0 : 1, $1.id) }
    for id in covers.keys where !online.contains(id) { hideCover(id) }
    settle()
  }

  private func makeScreen(_ id: CGDirectDisplayID, ddc: CFTypeRef?) -> Screen {
    let builtin = CGDisplayIsBuiltin(id) != 0
    // Only Apple-made screens: macOS 27 also "accepts" brightness for other monitors, but the
    // monitor itself never changes, so those go over DDC.
    let apple = builtin || (CGDisplayVendorNumber(id) == 1552 && (Private.canChangeBrightness?(id) ?? false))
    let ignoresDDC = defaults.bool(forKey: "ddcIgnored.\(Self.uuid(id))")
    let control: Screen.Control = apple ? .apple : (ddc != nil && !ignoresDDC ? .ddc : .software)
    let screen = Screen(id: id, uuid: Self.uuid(id), name: Self.name(id), isBuiltin: builtin, control: control, ddc: ddc)
    screen.bounds = CGDisplayBounds(id)
    switch control {
    case .apple:
      readBrightness(screen)
      hear(screen)
    case .ddc:
      screen.brightness = defaults.object(forKey: "brightness.\(screen.uuid)") as? Double ?? 1
      ddcQueue.async { [weak screen] in
        guard let screen, let service = screen.ddc, let read = DDC.read(service, command: DDC.brightness) else { return }
        DispatchQueue.main.async {
          screen.ddcMax = read.max
          screen.ddcAtLaunch = read.current
          screen.brightness = Double(read.current) / Double(read.max)
        }
      }
    case .software:
      screen.brightness = defaults.object(forKey: "brightness.\(screen.uuid)") as? Double ?? 1
      applyGamma(screen)
    }
    return screen
  }

  // MARK: Brightness

  private func readBrightness(_ screen: Screen) {
    var value: Float = 0
    guard Private.getBrightness?(screen.id, &value) == 0 else { return }
    screen.brightness = Double(value)
  }

  /// Asks macOS to report every brightness change on this Apple screen, however it was made, so
  /// its row always shows the real brightness (#11).
  private func hear(_ screen: Screen) {
    guard let register = Private.registerForBrightnessChanges, !hearing.contains(screen.id) else { return }
    let observer = UnsafeRawPointer(bitPattern: UInt(screen.id))
    let status = register(screen.id, observer, { _, observer, _, _, info in
      let id = CGDirectDisplayID(UInt(bitPattern: observer))
      let raw = (info as NSDictionary?)?["value"]
      guard let value = (raw as? NSNumber)?.doubleValue ?? (raw as? String).flatMap(Double.init) else { return }
      DispatchQueue.main.async { Screens.shared.heard(value, on: id) }
    })
    if status == 0 { hearing.insert(screen.id) }
  }

  /// macOS reported a brightness change. Curtain's own changes come back too: those are
  /// already in the row. A screen that's off keeps the brightness it goes back to.
  private func heard(_ value: Double, on id: CGDirectDisplayID) {
    guard let screen = all.first(where: { $0.id == id }), screen.control == .apple, !screen.isOff,
          !screen.echo.isEcho(value, at: ProcessInfo.processInfo.systemUptime) else { return }
    screen.brightness = value
    if followMac, screen.isBuiltin { follow(value) }
  }

  /// Writes an Apple screen's backlight, remembering it as Curtain's own change.
  private func setAppleBrightness(_ screen: Screen, _ value: Double) {
    screen.echo.wrote(Double(Float(value)), at: ProcessInfo.processInfo.systemUptime)
    hardware.setBacklight(screen.id, Float(value))
  }

  func setBrightness(_ screen: Screen, _ value: Double, showIndicator: Bool = false) {
    let value = min(1, max(screen.minimum, value))
    screen.brightness = value
    guard !screen.blackedOut else { return } // applied when it's turned back on
    switch screen.control {
    case .apple:
      setAppleBrightness(screen, value)
      // macOS's report of this change is an echo, so the monitors follow from here.
      if followMac, screen.isBuiltin { follow(value) }
    case .ddc:
      queueDDC(screen, UInt16((value * Double(screen.ddcMax)).rounded()))
      defaults.set(value, forKey: "brightness.\(screen.uuid)")
    case .software:
      applyGamma(screen)
      defaults.set(value, forKey: "brightness.\(screen.uuid)")
    }
    if showIndicator { OSD.showBrightness(value, on: screen.id) }
  }

  /// Slider drags fire far faster than a monitor can take DDC writes, so only the newest value
  /// waiting for each screen is sent.
  private func queueDDC(_ screen: Screen, _ raw: UInt16) {
    guard let service = screen.ddc else { return }
    let id = screen.id
    let alreadyQueued = pendingDDC[id] != nil
    pendingDDC[id] = raw
    guard !alreadyQueued else { return }
    ddcQueue.async { [weak self, weak screen] in
      var latest: UInt16?
      DispatchQueue.main.sync { latest = self?.pendingDDC[id] }
      while let value = latest {
        DDC.write(service, command: DDC.brightness, value: value)
        var check = false
        DispatchQueue.main.sync { check = screen.map { !$0.ddcVerified && $0.ddcAtLaunch != nil && $0.ddcAtLaunch != value } ?? false }
        if check, let screen { self?.verifyDDC(screen, service: service, expected: value) }
        DispatchQueue.main.sync {
          if self?.pendingDDC[id] == value { self?.pendingDDC[id] = nil; latest = nil } else { latest = self?.pendingDDC[id] }
          if screen?.control != .ddc { self?.pendingDDC[id] = nil; latest = nil }
        }
      }
    }
  }

  /// Some monitors (and many hubs and adapters) answer DDC reads but ignore writes. The first
  /// real change is read back once; if it didn't land, this monitor is dimmed in software from
  /// now on.
  private func verifyDDC(_ screen: Screen, service: CFTypeRef, expected: UInt16) {
    usleep(300_000)
    guard let read = DDC.read(service, command: DDC.brightness) else { return }
    DispatchQueue.main.sync {
      if read.current == expected { screen.ddcVerified = true; return }
      screen.control = .software
      defaults.set(true, forKey: "ddcIgnored.\(screen.uuid)")
      setBrightness(screen, screen.brightness)
      notice = "\(screen.name) ignores brightness commands, so Curtain dims it in software instead."
    }
  }

  // MARK: Colour curves
  // Ported from MonitorControl's Display.swift (MIT, see NOTICE): scale the default gamma table.

  /// How bright the colour curve should be: 0 when off, the slider for software dimming, else 1.
  private func gammaScale(_ screen: Screen) -> CGGammaValue {
    screen.blackedOut ? 0 : (screen.control == .software ? CGGammaValue(screen.brightness) : 1)
  }

  private func applyGamma(_ screen: Screen, scale: CGGammaValue? = nil) {
    // Captured before Curtain ever changes the curve, so this is the true calibration.
    if screen.calibration == nil {
      screen.calibration = hardware.curve(screen.id)
      Self.log.info("calibration of \(screen.id, privacy: .public) captured, top \(screen.calibration?.red.last ?? -1, privacy: .public)")
    }
    guard let c = screen.calibration else { return }
    let v = scale ?? gammaScale(screen)
    hardware.setCurve(screen.id, v == 1 && screen.control != .software && scale == nil ? c : c.scaled(v))
  }

  /// Eases the colour curve from one brightness to another, about as fast as macOS's own fades.
  private func fadeGamma(_ screen: Screen, from: CGGammaValue, to: CGGammaValue, duration: Double, done: (() -> Void)? = nil) {
    fades[screen.id]?.invalidate()
    let start = Date()
    let timer = Timer(timeInterval: 1.0 / 60, repeats: true) { [weak self] timer in
      let p = min(1, Date().timeIntervalSince(start) / duration)
      let eased = p * p * (3 - 2 * p)
      self?.applyGamma(screen, scale: from + (to - from) * CGGammaValue(eased))
      guard p >= 1 else { return }
      timer.invalidate()
      self?.fades[screen.id] = nil
      done?()
    }
    RunLoop.main.add(timer, forMode: .common)
    fades[screen.id] = timer
  }

  /// The screen the pointer is on: what the brightness keys change.
  func screenUnderPointer() -> Screen? {
    let point = NSEvent.mouseLocation
    guard let id = NSScreen.screens.first(where: { NSMouseInRect(point, $0.frame, false) })?.displayID else { return nil }
    return all.first { $0.id == id }
  }

  // MARK: Follow the Mac

  /// The other screens take the MacBook's brightness.
  private func follow(_ value: Double) {
    for screen in all where !screen.isBuiltin && !screen.isOff { setBrightness(screen, value) }
  }

  /// Only needed when macOS can't report the MacBook's brightness changes: then check every second.
  private func updateFollowTimer() {
    followTimer?.invalidate(); followTimer = nil
    guard followMac, let builtin = all.first(where: \.isBuiltin) else { return }
    if hearing.contains(builtin.id) {
      if !builtin.isOff { follow(builtin.brightness) }
      return
    }
    lastMacBrightness = -1
    let timer = Timer(timeInterval: 1, repeats: true) { _ in Screens.shared.followTick() }
    timer.tolerance = 0.5
    RunLoop.main.add(timer, forMode: .common)
    followTimer = timer
  }

  private func followTick() {
    guard let builtin = all.first(where: { $0.isBuiltin && !$0.isOff }) else { return }
    var value: Float = 0
    guard Private.getBrightness?(builtin.id, &value) == 0, abs(value - lastMacBrightness) > 0.004 else { return }
    lastMacBrightness = value
    builtin.brightness = Double(value)
    follow(Double(value))
  }

  // MARK: Quick off

  /// Fades a screen to black (off = true) or back (off = false). Returns false if it can't.
  @discardableResult
  /// `instant`: back on with no fade-in, for a screen left as the only one (#29).
  func setQuickOff(_ screen: Screen, off: Bool, instant: Bool = false) -> Bool {
    notice = nil
    if off {
      guard !screen.isOff else { return true }
      guard desk.canDarken(screen.id) else {
        notice = "One screen has to stay on. Turn another screen on first."
        return false
      }
      let from = gammaScale(screen)
      screen.blackedOut = true
      fadeGamma(screen, from: from, to: 0, duration: 0.25) { [weak self, weak screen] in
        guard let self, let screen, screen.blackedOut else { return }
        self.showCover(screen)
        self.setBacklight(screen, 0)
      }
    } else {
      guard screen.blackedOut else { return true }
      screen.blackedOut = false
      hideCover(screen.id)
      setBacklight(screen, screen.brightness)
      if instant {
        fades[screen.id]?.invalidate(); fades[screen.id] = nil
        applyGamma(screen)
      } else {
        fadeGamma(screen, from: 0, to: gammaScale(screen), duration: 0.35) { [weak self, weak screen] in
          if let screen { self?.applyGamma(screen) }
        }
      }
    }
    all = all // republish so the menu bar icon updates
    return true
  }

  /// Turn off, as you ask for it (a row's button or ⌃⌥C): those screens fade to black, then the
  /// Turn back on banner offers to undo it (#27).
  func turnOff(_ screens: [Screen]) {
    let off = screens.filter { !$0.isOff && setQuickOff($0, off: true) }.map(\.id)
    if !off.isEmpty { didTurnOff?(off) }
  }

  /// Whether a screen's colour curve is still fading (Tests/never-dark).
  func isFading(_ screen: Screen) -> Bool { fades[screen.id] != nil }

  /// Whether Turn off (or Disconnect) is allowed: another screen you can see has to be left, so
  /// you're never in the dark. The same rule the buttons refuse by (Desk.canDarken).
  func canTurnOff(_ screen: Screen) -> Bool {
    desk.canDarken(screen.id)
  }

  /// The backlight follows quick off where Curtain can reach it: MacBook and Apple screens, and
  /// monitors that take DDC. The black curve and cover do the rest.
  private func setBacklight(_ screen: Screen, _ value: Double) {
    switch screen.control {
    case .apple: setAppleBrightness(screen, value)
    case .ddc: queueDDC(screen, UInt16((value * Double(screen.ddcMax)).rounded()))
    case .software: break
    }
  }

  private func showCover(_ screen: Screen) {
    guard let ns = Self.nsScreen(screen.id) else { return }
    let window = covers[screen.id] ?? {
      let w = NSWindow(contentRect: ns.frame, styleMask: .borderless, backing: .buffered, defer: false)
      w.backgroundColor = .black
      w.isOpaque = true
      w.hasShadow = false
      w.isReleasedWhenClosed = false
      w.level = NSWindow.Level(rawValue: Int(CGShieldingWindowLevel()))
      w.collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary, .ignoresCycle]
      return w
    }()
    window.setFrame(ns.frame, display: true)
    window.orderFrontRegardless()
    covers[screen.id] = window
  }

  private func hideCover(_ id: CGDirectDisplayID) {
    covers[id]?.orderOut(nil)
    covers[id] = nil
  }

  // MARK: Unplug

  /// Unplugs (closed = true) or plugs back in a screen. Returns false if it can't.
  @discardableResult
  func setCurtain(_ screen: Screen, closed: Bool) -> Bool {
    notice = nil
    if closed {
      guard !screen.curtained else { return true }
      // The MacBook too (#46). If the last other screen goes, settle() reconnects it at once
      // (Desk.mustTurnAllOn), and after wake it's disconnected again only once another screen is
      // shown (Desk.toDisconnectAgain).
      guard desk.canDarken(screen.id) else {
        notice = "One screen has to stay on. Turn another screen on first."
        return false
      }
      if screen.blackedOut { // switching from quick off: drop the cover quietly
        screen.blackedOut = false
        hideCover(screen.id)
        setBacklight(screen, screen.brightness)
      }
      willReconfigure?(screen.id, true)
      guard hardware.configure([screen.id], enabled: false, fade: true, faded: refresh) else {
        notice = "macOS didn't let Curtain disconnect \(screen.name)."
        return false
      }
      offScreens[screen.id] = screen
      curtained[screen.uuid] = Int(screen.id)
      if screen.isBuiltin, !hardware.hdrNoted, let other = all.first(where: { $0.id != screen.id && !$0.isOff }) {
        notice = Wording.hdrNote(other: other.name)
        hardware.hdrNoted = true
      }
    } else {
      guard screen.curtained else { return true }
      willReconfigure?(screen.id, false)
      curtained[screen.uuid] = nil
      offScreens[screen.id] = nil
      _ = hardware.configure([screen.id], enabled: true, fade: true, faded: refresh)
    }
    screen.curtained = closed
    scheduleRefresh()
    return true
  }

  /// The keyboard shortcut: turn every screen back on if any is off, otherwise quick-off every
  /// screen except the one you're working on.
  func toggleAll() {
    switch desk.toggle(keep: screenUnderPointer()?.id) {
    case .turnAllOn: openAll()
    case .turnOff(let ids): turnOff(all.filter { ids.contains($0.id) })
    }
  }

  /// `instant`: turned-off screens come back with no fade-in (settle, when none was left on).
  func openAll(instant: Bool = false) {
    for screen in all where screen.blackedOut { setQuickOff(screen, off: false, instant: instant) }
    let unplugged = all.filter(\.curtained)
    guard !unplugged.isEmpty else { return }
    for screen in unplugged {
      curtained[screen.uuid] = nil
      offScreens[screen.id] = nil
      screen.curtained = false
    }
    _ = hardware.configure(unplugged.map(\.id), enabled: true, fade: true, faded: refresh) // one fade for all
    scheduleRefresh()
  }

  /// Never every screen dark (#29): after any change (a monitor unplugged, the lid closed, wake,
  /// unlock), if every screen left is turned off or unplugged, all of them come back on,
  /// backlights and colours included. Turn off and Unplug only check this when pressed.
  /// After any change: every screen back on if none is left on (Desk.mustTurnAllOn), else the
  /// screens you disconnected disconnected again if macOS plugged them back in (wake, unlock,
  /// replug), as long as another screen stays on (Desk.toDisconnectAgain).
  private func settle() {
    let desk = desk
    Self.log.info("settle: \(desk.seats.map { "\($0.id)\($0.isBuiltin ? " builtin" : "")\($0.blackedOut ? " off" : "")\($0.curtained ? " gone" : "")" }, privacy: .public) shown \(desk.shown.sorted(), privacy: .public) mustTurnAllOn \(desk.mustTurnAllOn, privacy: .public)")
    if desk.mustTurnAllOn {
      openAll(instant: true) // you're in the dark: no fade to wait through
      return
    }
    let again = desk.toDisconnectAgain(wanted: Set(curtained.keys))
    for screen in all where again.contains(screen.id) { setCurtain(screen, closed: true) }
  }

  /// Every screen back on, backlights and colours back to normal.
  func restoreEverything() {
    for timer in fades.values { timer.invalidate() }
    fades = [:]
    for screen in all where screen.blackedOut {
      screen.blackedOut = false
      hideCover(screen.id)
      if screen.control == .apple { hardware.setBacklight(screen.id, Float(screen.brightness)) }
      if screen.control == .ddc, let service = screen.ddc {
        DDC.write(service, command: DDC.brightness, value: UInt16((screen.brightness * Double(screen.ddcMax)).rounded()))
      }
    }
    curtained = [:]
    if !offScreens.isEmpty { _ = hardware.configure(Array(offScreens.keys), enabled: true, fade: false) {} }
    offScreens = [:]
    CGDisplayRestoreColorSyncSettings()
  }

  // MARK: Helpers

  /// What Curtain sees and does with the screens, for a desk check (#46): `log show --predicate
  /// 'subsystem == "com.saaquiblabs.curtain"' --info`.
  static let log = Logger(subsystem: "com.saaquiblabs.curtain", category: "screens")

  /// Each display: its ID, vendor and model, whether it's the MacBook or macOS's stand-in, and the
  /// top of its colour curve (1 is full; less is darker).
  private static func describe(_ ids: [CGDirectDisplayID]) -> String {
    ids.map { id in
      let vendor = CGDisplayVendorNumber(id), model = CGDisplayModelNumber(id)
      var r = [CGGammaValue](repeating: 0, count: 256), g = r, b = r
      var count: UInt32 = 0
      let top = CGGetDisplayTransferByTable(id, 256, &r, &g, &b, &count) == .success && count > 0 ? r[Int(count) - 1] : -1
      return "\(id) vendor \(String(vendor, radix: 16)) model \(String(model, radix: 16))"
        + (CGDisplayIsBuiltin(id) != 0 ? " builtin" : "") + (Desk.isPlaceholder(vendor: vendor, model: model) ? " placeholder" : "")
        + String(format: " curve top %.3f", top)
    }.joined(separator: "; ")
  }

  static func nsScreen(_ id: CGDirectDisplayID) -> NSScreen? {
    NSScreen.screens.first { $0.displayID == id }
  }

  private static func uuid(_ id: CGDirectDisplayID) -> String {
    guard let ref = CGDisplayCreateUUIDFromDisplayID(id)?.takeRetainedValue() else { return "display-\(id)" }
    return CFUUIDCreateString(nil, ref) as String
  }

  private static func name(_ id: CGDirectDisplayID) -> String {
    if CGDisplayIsBuiltin(id) != 0 { return "MacBook" }
    if let ns = nsScreen(id) {
      return ns.localizedName
    }
    if let info = Private.displayCreateInfoDictionary?(id)?.takeRetainedValue() as NSDictionary?,
       let names = info["DisplayProductName"] as? [String: String], let name = names["en_US"] ?? names.first?.value {
      return name
    }
    return "Display"
  }
}

extension NSScreen {
  /// The Core Graphics display this screen shows.
  var displayID: CGDirectDisplayID? { deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID }
}
