// What Screens asks of the Mac it runs on, to darken and disconnect screens: which displays macOS
// shows, their colour curves, an Apple screen's backlight, disconnecting and reconnecting, and the
// screens to keep disconnected across launches. Two adapters: MacHardware, the real displays, and
// PreviewHardware, for made-up screens (Tools/render-menu, Tests/never-dark, Tests/menu-panel),
// which touches nothing on the machine it runs on: no display, no backlight, no saved setting.
//
// Finding screens (Screens.refresh: names, bounds, DDC) stays in Screens: only a started set does
// it, and a made-up set is never started.

import AppKit
import CoreGraphics

/// A screen's colour curve, as Core Graphics gives it.
struct Curve {
  var red: [CGGammaValue], green: [CGGammaValue], blue: [CGGammaValue]
  var count: UInt32
  func scaled(_ v: CGGammaValue) -> Curve {
    Curve(red: red.map { $0 * v }, green: green.map { $0 * v }, blue: blue.map { $0 * v }, count: count)
  }
}

protocol Hardware: AnyObject {
  /// The displays macOS shows right now (its active list).
  func shown() -> Set<CGDirectDisplayID>
  /// The screen's colour curve as it is now, or nil if it can't be read.
  func curve(_ id: CGDirectDisplayID) -> Curve?
  func setCurve(_ id: CGDirectDisplayID, _ curve: Curve)
  /// An Apple screen's backlight, 0…1.
  func setBacklight(_ id: CGDirectDisplayID, _ value: Float)
  /// Disconnects (`enabled` false) or reconnects screens, for this session. With `fade`, every
  /// screen fades to black first and back in after, and `faded` runs once it has (on the main
  /// queue). False if macOS refused.
  func configure(_ ids: [CGDirectDisplayID], enabled: Bool, fade: Bool, faded: @escaping () -> Void) -> Bool
  /// Screens kept disconnected (UUID → display ID): through sleep and unlock, and reconnected at
  /// the next launch if Curtain didn't get to do it on the way out.
  var remembered: [String: Int] { get set }
  /// Whether the HDR note has been shown, the first time the MacBook was disconnected (#46).
  var hdrNoted: Bool { get set }
}

/// The real displays.
final class MacHardware: Hardware {
  private let defaults = UserDefaults.standard

  func shown() -> Set<CGDirectDisplayID> { Set(Self.list(CGGetActiveDisplayList)) }

  func curve(_ id: CGDirectDisplayID) -> Curve? {
    var r = [CGGammaValue](repeating: 0, count: 256), g = r, b = r
    var count: UInt32 = 0
    guard CGGetDisplayTransferByTable(id, 256, &r, &g, &b, &count) == .success, count > 0 else { return nil }
    return Curve(red: r, green: g, blue: b, count: count)
  }

  func setCurve(_ id: CGDirectDisplayID, _ c: Curve) {
    CGSetDisplayTransferByTable(id, c.count, c.red, c.green, c.blue)
  }

  func setBacklight(_ id: CGDirectDisplayID, _ value: Float) {
    _ = Private.setBrightness?(id, value)
  }

  var remembered: [String: Int] {
    get { defaults.dictionary(forKey: "curtained") as? [String: Int] ?? [:] }
    set { defaults.set(newValue, forKey: "curtained") }
  }

  var hdrNoted: Bool {
    get { defaults.bool(forKey: "hdrNoted") }
    set { defaults.set(newValue, forKey: "hdrNoted") }
  }

  /// The fade around a change: 0.15 s out, no hold, 0.15 s in. Tried against the old
  /// 0.3 s / 1.2 s hold / 0.5 s and no fade at all on #22: the shortest reads as a blink.
  static let fadeOut: Float = 0.15, fadeIn: Float = 0.15

  func configure(_ ids: [CGDirectDisplayID], enabled: Bool, fade: Bool, faded: @escaping () -> Void) -> Bool {
    guard fade else { return Self.configure(ids, enabled: enabled) }
    var token: CGDisplayFadeReservationToken = 0
    guard CGAcquireDisplayFadeReservation(5, &token) == .success else { return Self.configure(ids, enabled: enabled) }
    let normal = CGDisplayBlendFraction(kCGDisplayBlendNormal), black = CGDisplayBlendFraction(kCGDisplayBlendSolidColor)
    CGDisplayFade(token, Self.fadeOut, normal, black, 0, 0, 0, 1)
    let ok = Self.configure(ids, enabled: enabled)
    // Fades back in without blocking the app.
    DispatchQueue.global(qos: .userInteractive).async {
      CGDisplayFade(token, Self.fadeIn, black, normal, 0, 0, 0, 1)
      CGReleaseDisplayFadeReservation(token)
      DispatchQueue.main.async(execute: faded)
    }
    return ok
  }

  private static func configure(_ ids: [CGDirectDisplayID], enabled: Bool) -> Bool {
    guard let fn = Private.configureDisplayEnabled else { return false }
    var config: CGDisplayConfigRef?
    guard CGBeginDisplayConfiguration(&config) == .success else { return false }
    for id in ids where fn(config, id, enabled) != .success {
      CGCancelDisplayConfiguration(config)
      return false
    }
    // For this session only: `.permanently` rewrote macOS's saved display arrangement, which can
    // change scaling and colour settings later.
    return CGCompleteDisplayConfiguration(config, .forSession) == .success
  }

  static func list(_ fn: (UInt32, UnsafeMutablePointer<CGDirectDisplayID>?, UnsafeMutablePointer<UInt32>?) -> CGError) -> [CGDirectDisplayID] {
    var ids = [CGDirectDisplayID](repeating: 0, count: 16)
    var count: UInt32 = 0
    _ = fn(16, &ids, &count)
    return Array(ids.prefix(Int(count)))
  }
}

/// Made-up screens: macOS "shows" the ones that aren't disconnected; nothing is read or written.
final class PreviewHardware: Hardware {
  var displays: Set<CGDirectDisplayID> = []
  /// What was asked of it, for tests: (ids, enabled) per configure.
  private(set) var configured: [([CGDirectDisplayID], Bool)] = []
  var remembered: [String: Int] = [:]
  var hdrNoted = false

  func shown() -> Set<CGDirectDisplayID> { displays }
  func curve(_ id: CGDirectDisplayID) -> Curve? { nil }
  func setCurve(_ id: CGDirectDisplayID, _ curve: Curve) {}
  func setBacklight(_ id: CGDirectDisplayID, _ value: Float) {}
  func configure(_ ids: [CGDirectDisplayID], enabled: Bool, fade: Bool, faded: @escaping () -> Void) -> Bool {
    configured.append((ids, enabled))
    return true
  }
}
