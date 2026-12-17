// One screen's row in the menu: its name and state, Turn off or Disconnect (or Turn on or
// Reconnect), the brightness slider, and what each control would do (#26), lit with its tile.

import SwiftUI

struct ScreenRow: View {
  @ObservedObject var screen: Screen
  @ObservedObject var screens: Screens
  /// The screen lit on the desk map; this row lights up with its tile.
  @ObservedObject var lit: LitScreen
  /// Whether there's a map to light up with (any screen).
  var linked: Bool
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: Theme.Radius.row, style: .continuous)
    VStack(alignment: .leading, spacing: 10) {
      HStack(spacing: 8) {
        Image(systemName: screen.isBuiltin ? "laptopcomputer" : "display")
          .font(Theme.Font.icon)
          .foregroundStyle(screen.isOff ? Theme.textSecondary : Theme.accent)
          .frame(width: Theme.Size.badge, height: Theme.Size.badge)
          .background(Circle().fill(screen.isOff ? Theme.badgeOff : Theme.badge))
          .accessibilityHidden(true) // the screen's name follows
        VStack(alignment: .leading, spacing: 1) {
          Text(screen.name).font(Theme.Font.title).lineLimit(1)
          if screen.control == .software && !screen.isOff {
            // Its line is kept at 100% too, just invisible, so the row doesn't jump while the
            // slider crosses 100%.
            let shown = QuitNote.shows(dimmedInSoftware: true, isOff: false, brightness: screen.brightness)
            Text("Dimmed by Curtain until it quits").font(Theme.Font.caption).foregroundStyle(Theme.textFaint)
              .lineLimit(1)
              .opacity(shown ? 1 : 0)
              .accessibilityHidden(!shown)
              .help("This monitor doesn't accept brightness commands, so Curtain darkens the picture instead. It goes back to full brightness when Curtain quits.")
          }
        }
        .layoutPriority(1)
        Spacer(minLength: 4)
        let lastOn = !screen.isOff && !screens.canTurnOff(screen)
        ForEach(RowButtons.buttons(isBuiltin: screen.isBuiltin, turnedOff: screen.blackedOut,
                                   disconnected: screen.curtained), id: \.self) { kind in
          let result = ScreenRow.result(kind, screen: screen, other: otherName, onlyOneOn: lastOn)
          switch kind {
          case .disconnect:
            PillButton(title: "Disconnect", systemImage: "cable.connector.slash", prominent: false, result: result, lit: lit) {
              screens.setCurtain(screen, closed: true)
            }
            .disabled(lastOn)
          case .turnOff:
            PillButton(title: "Turn off", systemImage: "power", prominent: false, result: result, lit: lit) {
              screens.turnOff([screen])
            }
            .disabled(lastOn)
          case .turnOn:
            PillButton(title: "Turn on", systemImage: "power", prominent: true, result: result, lit: lit) {
              screens.setQuickOff(screen, off: false)
            }
          case .reconnect:
            PillButton(title: "Reconnect", systemImage: "cable.connector", prominent: true, result: result, lit: lit) {
              screens.setCurtain(screen, closed: false)
            }
          }
        }
      }
      if screen.isOff {
        Text(screen.isBuiltin && screen.curtained ? Wording.macBookDisconnectedLine(keys: Keys.shortcutLabel)
                                                  : Wording.offLine(disconnected: screen.curtained, other: otherName))
          .font(Theme.Font.caption).foregroundStyle(Theme.textSecondary)
          .frame(maxWidth: .infinity, minHeight: Theme.Size.slider, alignment: .leading)
      } else {
        BrightnessSlider(value: Binding(get: { screen.brightness },
                                        set: { screens.setBrightness(screen, $0) }),
                         minimum: screen.minimum, label: Wording.sliderLabel(screen: screen.name)) { pointed in
          // The tile's glow follows the pointer along the bar (#26).
          let result = ScreenRow.brightnessResult(screen: screen, to: pointed ?? screen.brightness)
          lit.hover(result, pointed != nil)
        }
      }
    }
    .padding(12)
    .background(
      ZStack {
        shape.fill(isLit ? Theme.rowHover : Theme.row)
          .shadow(isLit ? Theme.rowShadowHover : Theme.rowShadow)
        Drapes(closed: screen.isOff ? 1 : 0, real: screen.isOff, reduceMotion: reduceMotion).clipShape(shape)
      }
    )
    .overlay(shape.strokeBorder(isLit && linked ? Theme.tileRing : Theme.rowEdge, lineWidth: isLit && linked ? Theme.Size.rowFocusEdge : 1))
    // Selection (owner, #68: the cards should feel chosen too, not only the tiles): the card under
    // the pointer, or whose tile is, rises a touch in an accent glow; the others step back, dimmer
    // and a little out of focus, as their tiles do.
    .shadow(isLit && linked ? Theme.rowGlow : .none)
    .scaleEffect(isLit && linked && !reduceMotion ? Theme.Size.rowFocusScale : 1)
    .opacity(dimmed ? Theme.Size.rowDim : 1)
    .saturation(dimmed ? 0.75 : 1)
    .blur(radius: dimmed ? Theme.Size.rowBlur : 0)
    .zIndex(isLit ? 1 : 0)
    .onHover { lit.hover(screen.id, $0) }
    .animation(Theme.Motion.preview, value: lit.id)
    .animation(Theme.Motion.rowHover, value: isLit)
    .animation(reduceMotion ? Theme.Motion.reduced : Theme.Motion.swap, value: screen.isOff)
  }

  /// Under the pointer, or its tile is.
  private var isLit: Bool { lit.id == screen.id }
  /// Another screen is chosen: this card steps back.
  private var dimmed: Bool { linked && lit.id != nil && !isLit }

  private var otherName: String {
    screens.all.first { $0.id != screen.id && !$0.isOff }?.name ?? "your other screen"
  }

  /// What a row button would do: its line under the map, and its tile's preview unless it's
  /// disabled (the only screen on) (#26). `make renders` draws each one.
  static func result(_ kind: RowButtons.Kind, screen: Screen, other: String, onlyOneOn: Bool) -> HoverResult {
    let (preview, line): (TilePreview.Preview?, String)
    switch kind {
    case .disconnect:
      (preview, line) = (onlyOneOn ? nil : .disconnect,
                         Wording.disconnectLine(screen: screen.name, other: other, onlyOneOn: onlyOneOn))
    case .turnOff:
      (preview, line) = (onlyOneOn ? nil : .turnOff, Wording.turnOffLine(screen: screen.name, onlyOneOn: onlyOneOn))
    case .turnOn: (preview, line) = (.turnOn, Wording.turnOnLine(screen: screen.name))
    case .reconnect: (preview, line) = (.reconnect, Wording.reconnectLine(screen: screen.name))
    }
    return HoverResult(control: "\(screen.id) \(kind)", screen: screen.id, preview: preview, line: line)
  }

  static func brightnessResult(screen: Screen, to value: Double) -> HoverResult {
    HoverResult(control: "\(screen.id) slider", screen: screen.id, preview: .brightness(value),
                line: Wording.brightnessLine(screen: screen.name, to: value))
  }
}

/// The line under the desk map: what the control under the pointer would do (#26). Its room is
/// kept while nothing is under the pointer, so the menu doesn't jump. VoiceOver hears the same
/// line as each control's hint instead.
struct HoverLine: View {
  @ObservedObject var lit: LitScreen
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    Text(lit.result?.line ?? " ")
      .font(Theme.Font.caption).foregroundStyle(Theme.textSecondary)
      .lineLimit(1).truncationMode(.middle)
      .frame(maxWidth: .infinity)
      .opacity(lit.result == nil ? 0 : 1)
      .animation(reduceMotion ? Theme.Motion.reduced : Theme.Motion.preview, value: lit.result == nil)
      .accessibilityHidden(true)
  }
}

/// Quit's result: every tile that's off or disconnected comes halfway back (#26).
extension HoverResult {
  static let quit = HoverResult(control: "quit", screen: nil, preview: .quit, line: Wording.quitLine)
}
