// The menu's controls: keycaps, pill buttons, the brightness slider, switches and links. Each
// takes its look from Theme and shows the hand over it (`.clickable()`, Clickable.swift).

import SwiftUI

/// One key of a shortcut, drawn as a small raised keycap.
struct Keycap: View {
  var symbol: String

  var body: some View {
    let shape = RoundedRectangle(cornerRadius: Theme.Radius.keycap, style: .continuous)
    Text(symbol)
      .font(Theme.Font.keycap)
      .frame(minWidth: Theme.Size.keycap, minHeight: Theme.Size.keycap)
      .background(shape.fill(Theme.pill).shadow(Theme.pillShadow))
      .overlay(shape.strokeBorder(Theme.rowEdge, lineWidth: 1))
  }
}

/// The ⌃⌥C shortcut as keycaps (the footer, and the Turn back on banner).
struct ShortcutKeys: View {
  var body: some View {
    HStack(spacing: 2) {
      ForEach(Array(Keys.shortcutLabel.enumerated()), id: \.offset) { Keycap(symbol: String($0.element)) }
    }
  }
}

/// A small labelled button: what it does is written on it.
struct PillButton: View {
  var title: String
  var systemImage: String
  var prominent: Bool
  /// What it would do, shown on its tile and under the map while it's under the pointer (#26).
  var result: HoverResult
  @ObservedObject var lit: LitScreen
  var action: () -> Void

  var body: some View {
    // A click ends the preview: the real change takes over, and the button that takes this one's
    // place (Turn on for Turn off) waits for the pointer to come back before it previews.
    Button { lit.result = nil; action() } label: {
      Label(title, systemImage: systemImage)
        .font(Theme.Font.button)
        .labelStyle(.titleAndIcon)
        .padding(.horizontal, 9).padding(.vertical, 4)
        .fixedSize()
    }
    .buttonStyle(PillStyle(prominent: prominent))
    .onHover { lit.hover(result, $0) }
    .accessibilityHint(result.line)
  }
}

/// Ghost pill with a thin outline (Turn off), or a solid pill (Turn on).
struct PillStyle: ButtonStyle {
  var prominent: Bool

  func makeBody(configuration: Configuration) -> some View {
    PillBody(label: configuration.label, pressed: configuration.isPressed, prominent: prominent)
  }

  private struct PillBody<Content: View>: View {
    var label: Content
    var pressed: Bool
    var prominent: Bool
    @StateObject private var hover = Hover()
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.isEnabled) private var isEnabled
    @Environment(\.hoverPreview) private var hoverPreview

    var body: some View {
      let hovered = (hover.isHovered || hoverPreview) && isEnabled
      label
        .opacity(isEnabled ? 1 : Theme.unavailable)
        .foregroundStyle(prominent ? Theme.solidPillText : (hovered ? Theme.pillTextHover : Theme.pillText))
        .background(Capsule().fill(prominent ? (hovered ? Theme.solidPillHover : Theme.solidPill)
                                             : (hovered ? Theme.pillHover : Theme.pill))
                      .shadow(prominent ? (hovered ? Theme.solidPillGlowHover : Theme.solidPillGlow) : Theme.pillShadow))
        .overlay { if !prominent { CapsuleOutline(color: hovered ? Theme.pillEdgeHover : Theme.pillEdge) } }
        .contentShape(Capsule())
        .clickable()
        .onHover { hover.isHovered = $0 }
        .scaleEffect(pressed && !reduceMotion ? Theme.Motion.pressScale : 1)
        .opacity(pressed ? Theme.Motion.pressOpacity : 1)
        .animation(Theme.Motion.press, value: pressed)
        .animation(Theme.Motion.hover, value: hovered)
    }
  }
}

/// The brightness bar: a sheer fill with a knob at its end that carries the sun and follows the
/// pointer (the sun grows brighter as you go up). A click far from the knob glides there.
struct BrightnessSlider: View {
  @Binding var value: Double
  var minimum: Double
  /// What VoiceOver calls it: names its screen.
  var label: String
  /// The brightness under the pointer as it moves along the bar, nil once it leaves (#26).
  var pointing: (Double?) -> Void = { _ in }
  @StateObject private var hover = Hover()
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.hoverPreview) private var hoverPreview

  var body: some View {
    let hovered = hover.isHovered || hoverPreview
    GeometryReader { geo in
      let fraction = max(0, min(1, value))
      let height = geo.size.height
      let travel = geo.size.width - height                 // how far the knob's centre can move
      let fillWidth = height + travel * fraction
      let knob = height - Theme.Size.sliderKnobInset * 2
      let percentInside = fillWidth > geo.size.width - Theme.Size.percentRoom
      ZStack(alignment: .leading) {
        Capsule().fill(hovered ? Theme.trackHover : Theme.track)
        Capsule().fill(LinearGradient(colors: Theme.trackShade, startPoint: .top, endPoint: .center))
        ZStack {
          // The weave sits under the sheer's tint, so it only shows through faintly.
          Threads(step: Theme.Size.fillWeaveStep, width: 2, axis: .vertical).fill(Theme.fillWeave)
          Capsule().fill(LinearGradient(colors: Theme.fill, startPoint: .leading, endPoint: .trailing))
          Capsule().fill(LinearGradient(colors: Theme.fillHighlight, startPoint: .top, endPoint: .center))
        }
        .clipShape(Capsule())
        .overlay(Capsule().strokeBorder(Theme.fillEdge, lineWidth: 1))
        .shadow(Theme.fillGlow)
        .frame(width: fillWidth)
        Text("\(Int((fraction * 100).rounded()))%")
          .font(Theme.Font.numeric)
          .foregroundStyle(percentInside ? Theme.percentOnFill : Theme.percent)
          .frame(width: percentInside ? fillWidth - height - Theme.Size.percentGap : geo.size.width - Theme.Size.percentGap,
                 alignment: .trailing)
        Circle().fill(Theme.knob)
          .frame(width: knob, height: knob)
          .shadow(hovered ? Theme.knobShadowHover : Theme.knobShadow)
          .overlay(
            Image(systemName: fraction < 0.5 ? "sun.min.fill" : "sun.max.fill")
              .font(Theme.Font.button)
              .foregroundStyle(Theme.knobMark)
              .scaleEffect(Theme.Size.sunScale.lowerBound + (Theme.Size.sunScale.upperBound - Theme.Size.sunScale.lowerBound) * fraction)
          )
          .scaleEffect(hovered && !reduceMotion ? Theme.Size.knobHoverScale : 1)
          .offset(x: fillWidth - height + Theme.Size.sliderKnobInset)
      }
      .contentShape(Capsule())
      .clickable()
      .onHover { hover.isHovered = $0 }
      .onContinuousHover { phase in
        switch phase {
        case .active(let at): pointing(max(minimum, min(1, (at.x - height / 2) / max(1, travel))))
        case .ended: pointing(nil)
        }
      }
      .animation(Theme.Motion.hover, value: hovered)
      .gesture(DragGesture(minimumDistance: 0).onChanged { drag in
        let target = max(minimum, min(1, (drag.location.x - height / 2) / max(1, travel)))
        // While the button is down macOS sends drags, not hover: keep the tile's glow following
        // the knob, or it would wait for the release (#70).
        pointing(target)
        // Only the first touch glides (a click away from the knob); dragging follows the pointer.
        if drag.translation == .zero && abs(target - value) > Theme.Motion.sliderJump && !reduceMotion {
          withAnimation(Theme.Motion.slider) { value = target }
        } else {
          value = target
        }
      }.onEnded { _ in if !hover.isHovered { pointing(nil) } }) // let go off the bar: no glow left behind
    }
    .frame(height: Theme.Size.slider)
    // VoiceOver sees an ordinary slider: its screen's name, the percent the bar shows, and
    // VO-arrows step it by 1/16 like the brightness keys.
    .accessibilityRepresentation {
      Slider(value: $value, in: minimum...1, step: 0.0625) { Text(label) }
        .accessibilityValue("\(Int((value * 100).rounded())) percent")
    }
  }
}

struct SwitchRow: View {
  var title: String
  var detail: String?
  @Binding var isOn: Bool

  var body: some View {
    HStack(alignment: .center, spacing: 12) {
      VStack(alignment: .leading, spacing: 1) {
        Text(title).font(Theme.Font.body)
        if let detail { Text(detail).font(Theme.Font.caption).foregroundStyle(Theme.textSecondary) }
      }
      Spacer(minLength: 0)
      OutlinedSwitch(title: title, isOn: $isOn)
    }
  }
}

/// An outlined track with a white knob. VoiceOver sees an ordinary switch.
struct OutlinedSwitch: View {
  var title: String
  @Binding var isOn: Bool
  @StateObject private var hover = Hover()
  @Environment(\.accessibilityReduceMotion) private var reduceMotion
  @Environment(\.hoverPreview) private var hoverPreview

  var body: some View {
    let hovered = hover.isHovered || hoverPreview
    Button { isOn.toggle() } label: {
      ZStack(alignment: isOn ? .trailing : .leading) {
        Capsule().fill(isOn ? (hovered ? Theme.switchOnHover : Theme.switchOn) : (hovered ? Theme.switchOffHover : Theme.switchOff))
          .shadow(isOn ? (hovered ? Theme.switchGlowHover : Theme.switchGlow) : .none)
        CapsuleOutline(color: Theme.switchEdge)
        Circle().fill(Theme.knob)
          .frame(width: Theme.Size.knob, height: Theme.Size.knob)
          .shadow(hovered ? Theme.knobShadowHover : Theme.knobShadow)
          .padding(Theme.Size.knobInset)
      }
      .frame(width: Theme.Size.switchWidth, height: Theme.Size.switchHeight)
      .contentShape(Capsule())
    }
    .buttonStyle(.plain)
    .clickable()
    .onHover { hover.isHovered = $0 }
    .animation(reduceMotion ? Theme.Motion.reduced : Theme.Motion.toggle, value: isOn)
    .animation(Theme.Motion.hover, value: hovered)
    .accessibilityRepresentation { Toggle(title, isOn: $isOn) }
  }
}

/// A plain text link with an icon (the Accessibility notice); underlined under the pointer.
struct LinkButton: View {
  var title: String
  var systemImage: String
  var action: () -> Void
  @StateObject private var hover = Hover()
  @Environment(\.hoverPreview) private var hoverPreview

  var body: some View {
    Button(action: action) {
      HStack(spacing: 6) {
        Image(systemName: systemImage)
        Text(title).underline(hover.isHovered || hoverPreview)
      }
      .font(Theme.Font.caption).foregroundStyle(Theme.link)
      .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .clickable()
    .onHover { hover.isHovered = $0 }
  }
}

/// Quit, in the footer: brightens on a faint pill under the pointer.
struct QuitButton: View {
  /// Quit's result shows on the map: every screen that's off comes halfway back (#26).
  @ObservedObject var lit: LitScreen
  @StateObject private var hover = Hover()
  @Environment(\.hoverPreview) private var hoverPreview

  var body: some View {
    let hovered = hover.isHovered || hoverPreview
    Button("Quit") { NSApp.terminate(nil) } // applicationWillTerminate puts every screen back on
      .buttonStyle(.plain)
      .foregroundStyle(hovered ? Theme.text : Theme.textSecondary)
      .padding(.horizontal, 6).padding(.vertical, 2)
      .background(Capsule().fill(hovered ? Theme.quitHover : .clear))
      .contentShape(Capsule())
      .clickable()
      .onHover { hover.isHovered = $0; lit.hover(.quit, $0) }
      .animation(Theme.Motion.hover, value: hovered)
      .accessibilityHint(Wording.quitLine)
      .keyboardShortcut("q")
  }
}
