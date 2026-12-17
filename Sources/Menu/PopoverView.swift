// The menu bar popover: the desk map (DeskMap/DeskMap.swift), one row per screen (ScreenRow.swift),
// three switches (Controls.swift).
// Its whole look comes from Theme (Linen & Dusk): colours, fonts, shapes, surface and timings.
// Layout (spacing, padding) still lives here; `make theme-check` guards the rest.

import SwiftUI

/// The menu. It takes its screens and keys from outside so it can be drawn from made-up
/// screens (Tools/render-menu); the app passes the shared ones.
struct PopoverView: View {
  @ObservedObject var screens: Screens
  @ObservedObject var keys: Keys
  /// Set by the app as the menu opens, so its content can come into focus.
  @ObservedObject var presence = MenuPresence()
  /// Which screen's tile or row is under the pointer (`make renders` sets one to show it lit).
  @ObservedObject var lit = LitScreen()
  /// Each screen's own wallpaper for the desk map (the app passes the real ones; renders keep the gradient).
  @ObservedObject var wallpapers = Wallpapers()
  @Environment(\.accessibilityReduceMotion) private var reduceMotion

  var body: some View {
    let mapShown = !screens.all.isEmpty   // a lone MacBook too (owner, #68: its tile was missing)
    VStack(alignment: .leading, spacing: 14) {
      header
      VStack(spacing: 6) {
        if mapShown { DeskMap(screens: screens, lit: lit, wallpapers: wallpapers) }
        HoverLine(lit: lit)
      }
      VStack(spacing: 10) {
        ForEach(screens.all) { ScreenRow(screen: $0, screens: screens, lit: lit, linked: mapShown) }
      }
      if let notice = screens.notice {
        HStack(alignment: .top, spacing: 6) {
          Image(systemName: "exclamationmark.circle")
          Text(notice).fixedSize(horizontal: false, vertical: true)
        }
        .font(Theme.Font.caption).foregroundStyle(Theme.textSecondary)
      }
      StitchedThread()
      VStack(spacing: 10) {
        SwitchRow(title: "Follow the Mac", detail: "Monitors match your MacBook's brightness", isOn: $screens.followMac)
        SwitchRow(title: "Brightness keys", detail: "Change the screen under the pointer", isOn: $keys.brightnessKeys)
        if keys.needsPermission {
          VStack(alignment: .leading, spacing: 3) {
            LinkButton(title: "Allow Accessibility so the keys reach your monitor", systemImage: "hand.raised",
                       action: keys.askForPermission)
            // A grant made for an older build still shows as on in System Settings (#11).
            Text("Already on? It's for an older Curtain: select Curtain there, remove it with −, then add it again.")
              .font(Theme.Font.caption).foregroundStyle(Theme.textSecondary)
              .fixedSize(horizontal: false, vertical: true)
          }
          .frame(maxWidth: .infinity, alignment: .leading)
        }
        SwitchRow(title: "Open at login", detail: nil, isOn: $screens.openAtLogin)
      }
      StitchedThread()
      footer
    }
    .padding(16)
    .blur(radius: presence.shown || reduceMotion ? 0 : Theme.Motion.openBlur)
    .scaleEffect(presence.shown || reduceMotion ? 1 : Theme.Motion.openScale, anchor: .top)
    .frame(width: Theme.Size.panelWidth)
    // The menu's own size, so the panel can fit it as rows come and go (a monitor unplugged).
    .background(GeometryReader { proxy in
      Rectangle().hidden().preference(key: MenuSize.self, value: proxy.size)
    })
    .onPreferenceChange(MenuSize.self) { presence.resized?($0) }
    // A closing menu hears no pointer leaving, so a preview could still be up when it reopens.
    .onChange(of: presence.shown) { _ in lit.result = nil }
    .foregroundStyle(Theme.text)
    .background(MenuSurface())
  }

  private var header: some View {
    HStack(spacing: 8) {
      Image(systemName: screens.all.contains(where: \.isOff) ? "curtains.closed" : "curtains.open")
        .font(Theme.Font.mark).foregroundStyle(Theme.accent)
        .accessibilityHidden(true) // the summary beside it says the same in words
      Text("Curtain").font(Theme.Font.wordmark)
      Spacer()
      Text(summary).font(Theme.Font.summary).foregroundStyle(Theme.textSecondary)
    }
  }

  private var summary: String {
    Wording.summary(off: screens.all.filter(\.isOff).count, total: screens.all.count)
  }

  private var footer: some View {
    HStack(spacing: 6) {
      HStack(spacing: 6) {
        ShortcutKeys()
        Text("turns other screens off / on")
      }
      // One line for VoiceOver, keys as words: "Control Option C turns other screens off / on".
      .accessibilityElement(children: .ignore)
      .accessibilityAddTraits(.isStaticText)
      .accessibilityLabel(Wording.spokenKeys(Keys.shortcutLabel) + " turns other screens off / on")
      Spacer()
      QuitButton(lit: lit)
    }
    .font(Theme.Font.caption).foregroundStyle(Theme.textSecondary)
  }
}

/// Whether the menu is showing; the app flips it as the panel opens and closes. `resized` hears
/// the menu's size whenever its content changes, so the panel can fit it (not published: setting
/// it redraws nothing).
final class MenuPresence: ObservableObject {
  @Published var shown = true
  var resized: ((CGSize) -> Void)?
}

private struct MenuSize: PreferenceKey {
  static var defaultValue = CGSize.zero
  static func reduce(value: inout CGSize, nextValue: () -> CGSize) { value = nextValue() }
}
