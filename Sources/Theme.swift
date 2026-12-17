// Curtain's look: Linen & Dusk (the owner's pick on issue #3; see docs/identity/directions.html).
// Every colour, shape, surface and motion the menu uses comes from here; the views read nothing
// else. Follows macOS: frosted linen with dusk blue by day, deep graphite with a lighter dusk blue at night.
// Increase Contrast strengthens text and edges in both. The desk map (#24) is drawn from the
// owner's pick on #23: bezelled monitors with drapes from both sides.

import AppKit
import SwiftUI

enum Theme {
  // MARK: Colours

  /// Draws every colour as Increase Contrast would. Only for `make renders`: macOS won't give an
  /// offscreen window the high-contrast appearances, so the pictures can't get them otherwise.
  static var previewIncreaseContrast = false

  /// A colour that follows the appearance it's drawn in (light/dark, and Increase Contrast).
  private static func dynamic(_ light: NSColor, _ dark: NSColor,
                              contrastLight: NSColor? = nil, contrastDark: NSColor? = nil) -> Color {
    Color(nsColor: NSColor(name: nil) { appearance in
      switch appearance.bestMatch(from: [.aqua, .darkAqua, .accessibilityHighContrastAqua, .accessibilityHighContrastDarkAqua]) {
      case .darkAqua?: return previewIncreaseContrast ? contrastDark ?? dark : dark
      case .accessibilityHighContrastAqua?: return contrastLight ?? light
      case .accessibilityHighContrastDarkAqua?: return contrastDark ?? dark
      default: return previewIncreaseContrast ? contrastLight ?? light : light
      }
    })
  }

  private static func rgb(_ hex: Int, _ alpha: CGFloat = 1) -> NSColor {
    NSColor(srgbRed: CGFloat(hex >> 16 & 0xFF) / 255, green: CGFloat(hex >> 8 & 0xFF) / 255,
            blue: CGFloat(hex & 0xFF) / 255, alpha: alpha)
  }

  // The named palette.
  private static let linen = 0xFAFAF7, duskBlue = 0x5D6FA6, duskBlueDeep = 0x4E5F93, sheer = 0xC9D3EA
  private static let ink = 0x2A2F3B
  // Night: deep graphite with a lighter dusk blue (the owner's pick on the page, #70 round 7).
  private static let graphite = 0x141416, duskNight = 0x93A5DE, duskNightLight = 0xAAB9E8

  /// The panel's tint over the frosted glass.
  static let panel = dynamic(rgb(0xF8F8F6, 0.9), rgb(graphite, 0.72),
                             contrastLight: rgb(linen, 0.97), contrastDark: rgb(0x242426, 0.97))
  /// Light from the top of the panel, gone by 40% of its height. No grain on panels (owner, #70).
  static let panelSheen = [dynamic(rgb(0xFFFFFF, 0.4), rgb(0xFFFFFF, 0.06)), Color.clear]
  static let panelSheenEnd = UnitPoint(x: 0.5, y: 0.4)
  /// The panel's inner edge.
  static let panelEdge = dynamic(rgb(0xFFFFFF, 0.9), rgb(0xFFFFFF, 0.14), contrastLight: rgb(ink, 0.4), contrastDark: rgb(0xFFFFFF, 0.4))

  /// Text: names and titles, secondary lines, the faintest hints.
  static let text = dynamic(rgb(ink), rgb(0xF5F5F7), contrastLight: rgb(0x14171E), contrastDark: rgb(0xFFFFFF))
  static let textSecondary = dynamic(rgb(0x687084), rgb(0xA1A1A6), contrastLight: rgb(0x3E4454), contrastDark: rgb(0xD1D1D6))
  /// A control you can't use right now (Turn off on the only screen that's on) shows at this opacity.
  static let unavailable = 0.4
  static let textFaint = dynamic(rgb(0x9AA0AE), rgb(0x86868B), contrastLight: rgb(0x555B6B), contrastDark: rgb(0xAEAEB2))
  /// The identity's mark colour: dusk blue by day, a lighter dusk blue at night. The header's curtain,
  /// Turn on and switches that are on all use it.
  static let accent = dynamic(rgb(duskBlue), rgb(duskNight), contrastLight: rgb(duskBlueDeep), contrastDark: rgb(duskNightLight))

  /// A screen's row.
  static let row = dynamic(rgb(0xFFFFFF, 0.94), rgb(0xFFFFFF, 0.065))
  static let rowHover = dynamic(rgb(0xFFFFFF), rgb(0xFFFFFF, 0.1))
  static let rowEdge = dynamic(rgb(ink, 0.16), rgb(0xFFFFFF, 0.16), contrastLight: rgb(ink, 0.35), contrastDark: rgb(0xFFFFFF, 0.35))
  /// The soft disc behind a screen's icon: accent-tinted while on, plain while off.
  static let badge = dynamic(rgb(duskBlue, 0.12), rgb(duskNight, 0.14))
  static let badgeOff = dynamic(rgb(ink, 0.06), rgb(0xFFFFFF, 0.06))
  /// Rows sit on the cloth as raised cards, and lift a little under the pointer.
  static let rowShadow = Shadow(color: dynamic(rgb(0x283450, 0.10), rgb(0x000000, 0.35)), radius: 6, y: 2)
  static let rowShadowHover = Shadow(color: dynamic(rgb(0x283450, 0.16), rgb(0x000000, 0.45)), radius: 12, y: 5)
  /// The chosen card's glow, in the accent (#68).
  static let rowGlow = Shadow(color: dynamic(rgb(duskBlue, 0.35), rgb(duskNight, 0.35)), radius: 14, y: 4)

  /// Ghost pill (Turn off): a raised, thinly outlined pill, tinted under the pointer.
  static let pill = dynamic(rgb(0xFFFFFF, 0.7), rgb(0xFFFFFF, 0.04))
  static let pillText = text
  static let pillEdge = dynamic(rgb(ink, 0.16), rgb(0xFFFFFF, 0.2), contrastLight: rgb(ink, 0.6), contrastDark: rgb(0xFFFFFF, 0.6))
  /// Under the pointer the ghost pill takes on the accent: a sheer dusk fill, an
  /// accent outline and accent text, so it's plain at a glance that it will respond (#10).
  static let pillHover = dynamic(rgb(0xE2E7F4), rgb(duskNight, 0.2), contrastLight: rgb(0xD5DCEE))
  static let pillEdgeHover = dynamic(rgb(duskBlue, 0.6), rgb(duskNight, 0.6), contrastLight: rgb(duskBlueDeep), contrastDark: rgb(duskNightLight))
  static let pillTextHover = dynamic(rgb(duskBlueDeep), rgb(duskNightLight), contrastLight: rgb(0x34437A))
  static let pillShadow = Shadow(color: dynamic(rgb(0x283450, 0.10), rgb(0x000000, 0.3)), radius: 2, y: 1)
  /// Solid pill (Turn on): glows in the accent colour.
  static let solidPill = accent
  static let solidPillHover = dynamic(rgb(duskBlueDeep), rgb(duskNightLight))
  static let solidPillText = dynamic(rgb(0xFFFFFF), rgb(0x14182A))
  static let solidPillGlow = Shadow(color: dynamic(rgb(duskBlue, 0.45), rgb(duskNight, 0.4)), radius: 6, y: 2)
  static let solidPillGlowHover = Shadow(color: dynamic(rgb(duskBlue, 0.7), rgb(duskNight, 0.65)), radius: 10, y: 3)

  /// Brightness slider: the track, the sheer fill (a gradient with a faint weave and a soft
  /// edge), the sun, and the percentage beside or on the fill.
  static let track = dynamic(rgb(ink, 0.07), rgb(0xFFFFFF, 0.07), contrastLight: rgb(ink, 0.16), contrastDark: rgb(0xFFFFFF, 0.16))
  /// Under the pointer the track deepens and the knob lifts and grows a little.
  static let trackHover = dynamic(rgb(ink, 0.12), rgb(0xFFFFFF, 0.12), contrastLight: rgb(ink, 0.24), contrastDark: rgb(0xFFFFFF, 0.24))
  static let fill = [dynamic(rgb(duskBlue, 0.32), rgb(0xFFFFFF, 0.14), contrastLight: rgb(duskBlue, 0.5)),
                     dynamic(rgb(duskBlue, 0.58), rgb(0xFFFFFF, 0.2), contrastLight: rgb(duskBlue, 0.8))]
  static let fillWeave = dynamic(rgb(0xFFFFFF, 0.18), rgb(0x000000, 0))
  /// Light catching the top of the fill, and its soft glow on the track.
  static let fillHighlight = [dynamic(rgb(0xFFFFFF, 0.45), rgb(0xFFFFFF, 0.3)), Color.clear]
  /// A fine light edge around the fill at night, where it is a sheer white.
  static let fillEdge = dynamic(rgb(0x000000, 0), rgb(0xFFFFFF, 0.22))
  static let fillGlow = Shadow(color: dynamic(rgb(duskBlue, 0.3), rgb(0x000000, 0)), radius: 4, y: 1)
  /// The track is pressed into the row: a faint shade along its top.
  static let trackShade = [dynamic(rgb(ink, 0.07), rgb(0x000000, 0.25)), Color.clear]
  /// The sun on the slider's knob.
  static let knobMark = dynamic(rgb(duskBlue), rgb(0x1C1C1E), contrastLight: rgb(duskBlueDeep), contrastDark: rgb(0x000000))
  static let percent = textSecondary
  static let percentOnFill = dynamic(rgb(0x2F3C66), rgb(0xFFFFFF), contrastLight: rgb(0x1C2547))

  /// Switches: outlined track, a white knob that casts a soft shadow, a glow when on.
  /// (Proportions ported from najmushsaaquib.com's prototype switch.)
  static let switchOff = dynamic(rgb(ink, 0.14), rgb(0xFFFFFF, 0.16))
  static let switchOn = accent
  /// Under the pointer: the track deepens (off) or brightens (on), the glow and knob shadow grow.
  static let switchOffHover = dynamic(rgb(ink, 0.24), rgb(0xFFFFFF, 0.26))
  static let switchOnHover = solidPillHover
  static let switchGlowHover = Shadow(color: dynamic(rgb(duskBlue, 0.6), rgb(duskNight, 0.55)), radius: 8, y: 2)
  static let switchEdge = rowEdge
  static let switchGlow = Shadow(color: dynamic(rgb(duskBlue, 0.4), rgb(duskNight, 0.35)), radius: 5, y: 1)
  static let knob = Color(nsColor: rgb(0xFFFFFF))
  static let knobShadow = Shadow(color: Color(nsColor: rgb(0x000000, 0.28)), radius: 2.5, y: 1.5)
  static let knobShadowHover = Shadow(color: Color(nsColor: rgb(0x000000, 0.4)), radius: 4, y: 2)

  /// The drapes drawn across a screen that's off, on its row and its tile: pleated linen, each
  /// fold lit on one side and shaded on the other, two panels that meet in the middle, each with a
  /// shadow from its leading edge.
  static let pleatLight = dynamic(rgb(0xEEF1F8, 0.97), rgb(0x4A4A50, 0.96))
  static let pleatDark = dynamic(rgb(sheer, 0.97), rgb(0x28282C, 0.96))
  /// The cloth's glass (#68): its tint at the top and at the foot, as the site's drapes
  /// (--drape-a, --drape-b), worked into the cloth by Cloth.swift's shader (0…1 sRGB).
  static let clothTintLight = ((0.933, 0.945, 0.973), (0.824, 0.851, 0.918))
  static let clothTintDark = ((0.29, 0.29, 0.314), (0.173, 0.173, 0.188))
  static let curtainShadow = Shadow(color: dynamic(rgb(0x283450, 0.25), rgb(0x000000, 0.5)), radius: 5, y: 0, x: 4)
  /// The smaller drapes on a tile cast a smaller shadow.
  static let tileCurtainShadow = Shadow(color: dynamic(rgb(0x283450, 0.25), rgb(0x000000, 0.5)), radius: 2, y: 0, x: 2)

  /// The desk map (#24): each screen drawn as a monitor, a dark bezel around a dusk wallpaper
  /// (a deeper dusk at night), the monitor on a stand, the MacBook on its keyboard deck.
  static let bezel = dynamic(rgb(ink), rgb(0x0C0C0E), contrastLight: rgb(0x14171E), contrastDark: rgb(0x05070C))
  static let bezelEdge = dynamic(rgb(0xFFFFFF, 0), rgb(0xFFFFFF, 0.14), contrastDark: rgb(0xFFFFFF, 0.45))
  static let deck = dynamic(rgb(0xC3C8D4), rgb(0x48484C), contrastLight: rgb(0x8E95A6), contrastDark: rgb(0x7C84A0))
  static let deckNotch = Color(nsColor: rgb(0x000000, 0.18))
  static let wallpaper = [dynamic(rgb(0xE6EBF6), rgb(0xB9CBE6)), dynamic(rgb(0xA9B6DA), rgb(0x6F83A6)),
                          dynamic(rgb(duskBlue), rgb(0x2E3A52))]
  /// The wallpaper's gradient runs at 160°: from near the top, a little right, to near the bottom.
  static let wallpaperStart = UnitPoint(x: 0.33, y: 0.03), wallpaperEnd = UnitPoint(x: 0.67, y: 0.97)
  /// Light catching the top of the glass.
  static let screenSheen = Color(nsColor: rgb(0xFFFFFF, 0.4))
  /// Brightness dims the wallpaper: black over it, this strong at 0%.
  static let screenDim = Color(nsColor: rgb(0x000000, 1))
  static let screenDimMax = 0.82
  /// ...and its glow on the cloth, in the accent colour, growing with brightness.
  static func tileGlow(_ glow: Double) -> Shadow {
    Shadow(color: dynamic(rgb(duskBlue, 0.04 + 0.32 * glow), rgb(duskNight, 0.04 + 0.32 * glow)),
           radius: 1 + 6 * glow, y: 0)
  }
  /// A disconnected screen: only its dashed outline is left.
  static let tileOutline = dynamic(rgb(ink, 0.38), rgb(0xF5F5F7, 0.34), contrastLight: rgb(ink, 0.75), contrastDark: rgb(0xFFFFFF, 0.7))
  /// The ring around a tile whose row is under the pointer, and that row's edge while its tile is.
  static let tileRing = dynamic(rgb(duskBlue, 0.75), rgb(duskNight, 0.8), contrastLight: rgb(duskBlueDeep), contrastDark: rgb(duskNightLight))
  static let rowEdgeLit = dynamic(rgb(duskBlue, 0.45), rgb(duskNight, 0.45), contrastLight: rgb(duskBlueDeep), contrastDark: rgb(duskNightLight))
  /// The name under a tile: secondary, full text while lit, faint while disconnected.
  static let tileName = textSecondary
  static let tileNameLit = text
  static let tileNameGone = textFaint

  /// The stitched thread between sections.
  static let thread = textFaint
  static let threadOpacity = 0.55

  /// Quit, under the pointer: full-strength text on a faint pill.
  static let quitHover = dynamic(rgb(ink, 0.08), rgb(0xFFFFFF, 0.1))

  /// Links (the Accessibility notice).
  static let link = dynamic(rgb(duskBlueDeep), rgb(duskNightLight), contrastLight: rgb(0x34437A))

  // MARK: Fonts by role: Manrope, with Newsreader Italic for the wordmark (Sources/Fonts.swift, #5)

  /// A role's bundled face, or the system font it falls back to if that face didn't load.
  /// Read only after Fonts.register (the app's launch, the render harness).
  private static func bundled(_ role: Fonts.Role, fallback: SwiftUI.Font) -> SwiftUI.Font {
    Fonts.font(role).map(SwiftUI.Font.init) ?? fallback
  }

  enum Font {
    static let wordmark = bundled(.wordmark, fallback: .system(size: 18, weight: .regular, design: .serif).italic())
    static let title = bundled(.title, fallback: .system(size: 13, weight: .semibold))
    static let body = bundled(.body, fallback: .system(size: 13))
    static let caption = bundled(.caption, fallback: .system(size: 10))
    static let button = bundled(.button, fallback: .system(size: 11, weight: .semibold))
    static let numeric = bundled(.numeric, fallback: .system(size: 11, weight: .semibold).monospacedDigit())
    static let summary = bundled(.summary, fallback: .system(size: 10).monospacedDigit())
    // SF Symbols and the ⌃⌥ keycaps stay on the system font: Manrope doesn't draw them.
    static let mark = SwiftUI.Font.system(size: 15, weight: .medium)
    static let icon = SwiftUI.Font.system(size: 12)
    static let keycap = SwiftUI.Font.system(size: 9.5, weight: .medium)
  }

  // MARK: Shapes

  enum Radius {
    static let panel: CGFloat = 18
    static let row: CGFloat = 14
    static let keycap: CGFloat = 4
    /// Desk map: a monitor's corners, the MacBook's (rounder lid, square hinge), the glass inside.
    static let monitor: CGFloat = 5
    static let laptopTop: CGFloat = 6, laptopBottom: CGFloat = 2
    static let glass: CGFloat = 2
    static let deck: CGFloat = 4
  }

  enum Size {
    static let panelWidth: CGFloat = 372
    static let slider: CGFloat = 26
    static let badge: CGFloat = 24
    static let keycap: CGFloat = 15
    static let switchWidth: CGFloat = 38, switchHeight: CGFloat = 22, knob: CGFloat = 17, knobInset: CGFloat = 2.5
    static let gathered: CGFloat = 0.001    // how much of each drape stays, gathered at its edge, while the screen is on
    static let folds: [CGFloat] = [15, 19, 13, 17, 14, 20, 16] // curtain pleat widths, repeating: cloth isn't even
    static let clothFold: CGFloat = 22       // a fold of the drapes' cloth on a row (a tile's: × tileFolds)
    /// Focus on the map (owner, #68): the screen under the pointer comes forward, a touch larger and
    /// brighter, the others go soft; a screen that's off or unplugged stays a little out of focus.
    static let focusScale: CGFloat = 1.05, focusBlur: CGFloat = 0.45, offBlur: CGFloat = 0.5
    static let focusBright: Double = 0.04, focusDim: Double = -0.06
    /// The rows: the chosen card a touch larger with an accent edge; the others dimmer and soft.
    static let rowFocusScale: CGFloat = 1.015, rowFocusEdge: CGFloat = 2, rowDim: Double = 0.7, rowBlur: CGFloat = 0.25
    static let clothContrast: Double = 0.45  // the cloth's light and shade in the menu, against the film's (words sit on it)
    static let fillWeaveStep: CGFloat = 9   // slider fill: a 2 pt thread every 9 pt
    static let sliderKnobInset: CGFloat = 2.5 // the slider's knob sits this far inside the track
    static let knobHoverScale: CGFloat = 1.08 // the slider's knob grows this much under the pointer
    static let percentRoom: CGFloat = 52      // the percentage moves onto the fill when the knob gets this close to the end
    static let percentGap: CGFloat = 10
    static let sunScale: ClosedRange<CGFloat> = 0.85...1.15 // the sun grows as the screen brightens
    static let stitch: [CGFloat] = [3, 4]   // divider: 3 pt stitch, 4 pt gap

    /// Desk map (#24): the whole desk fits this box (the panel's width inside its padding), and
    /// neighbouring tiles sit this far apart.
    static let mapWidth: CGFloat = 340, mapHeight: CGFloat = 90, tileGap: CGFloat = 6
    /// Under the tiles: room for the stand or deck and the name.
    static let mapFoot: CGFloat = 31
    static let bezel: CGFloat = 3, laptopChin: CGFloat = 4   // the MacBook's bezel is a touch deeper at the hinge
    static let sheen: CGFloat = 3                            // the light along the top of the glass
    /// A monitor's stand (Stand.swift, the site's and the film's): points per unit of a landscape
    /// monitor a thousand wide (the site's 140-wide tile), and how far its foot drops below the screen.
    static let standUnit: CGFloat = 0.14, standDrop: CGFloat = 86
    static let deckHeight: CGFloat = 4, deckOverhang: CGFloat = 0.07 // the keyboard deck reaches 7% past the lid on each side
    static let deckNotch: CGFloat = 1.5, deckNotchWidth: CGFloat = 0.2
    static let nameBelowMonitor: CGFloat = 15, nameBelowLaptop: CGFloat = 8
    static let outlineWidth: CGFloat = 1.5, outlineDash: [CGFloat] = [4, 3]
    static let ringWidth: CGFloat = 1.5, ringGap: CGFloat = 3
    static let tileFolds: CGFloat = 0.36   // a tile's pleats are this much narrower than a row's
    static let drapeOverlap: CGFloat = 0.505 // each drape covers just over half, so they meet with no seam
    // The Turn back on banner (#27): this far above the bottom of the screen (the Dock's top, if
    // it shows), centred.
    static let bannerLift: CGFloat = 64
    static let bannerClosePadding: CGFloat = 5 // the × button: a small round pill
  }

  // MARK: Motion (all under 250 ms but the drapes; Reduce Motion swaps movement for a short fade)

  enum Motion {
    /// The menu opens: fades in, drifting down this far.
    static let open = 0.2
    static let openDrift: CGFloat = 6
    /// ...and its content comes into focus from a soft blur and a touch smaller.
    static let openBlur: CGFloat = 4
    static let openScale: CGFloat = 0.98
    static let openContent = Animation.easeOut(duration: 0.2)
    /// The menu closes: the same in reverse, a little quicker, rising as it fades.
    static let close = 0.15
    static let closeDrift: CGFloat = 4
    static let closeContent = Animation.easeIn(duration: 0.15)
    /// Turning a screen off or on: the drapes close from both sides, on its row and its tile. The
    /// one motion over 250 ms, by the owner's choice on #23: 720 ms, a gentle start, a soft landing.
    static let drapes = Animation.timingCurve(0.45, 0.05, 0.25, 1, duration: 0.72)
    /// A tile fading to its outline as its screen is unplugged, and back.
    static let tileGone = Animation.easeOut(duration: 0.2)
    /// A tile showing what the control under the pointer would do, halfway, and its line (#26).
    static let preview = Animation.easeOut(duration: 0.2)
    /// The slider glides to a click far from its edge.
    static let slider = Animation.easeOut(duration: 0.12)
    static let sliderJump = 0.08
    static let toggle = Animation.timingCurve(0.3, 0.7, 0.4, 1, duration: 0.2) // ported switch ease, kept under 250 ms
    static let press = Animation.easeOut(duration: 0.12)
    static let pressScale: CGFloat = 0.94 // pills shrink a touch while pressed (not with Reduce Motion)
    static let pressOpacity = 0.8
    static let hover = Animation.easeOut(duration: 0.12)
    static let rowHover = Animation.easeOut(duration: 0.15)
    static let swap = Animation.easeOut(duration: 0.16)
    /// The Turn back on banner (#27) fades in rising this far, and fades out sinking back; the
    /// menu's open and close timings. With Reduce Motion, just the fade.
    static let bannerRise: CGFloat = 8
    /// With Reduce Motion: a plain fade, no movement.
    static let reduced = Animation.easeOut(duration: 0.12)
    static let reducedOpen = 0.12
    static let reducedClose = 0.1
  }

  // MARK: Depth

  /// A soft drop shadow: colour, blur and how far down it falls.
  struct Shadow {
    var color: Color
    var radius: CGFloat
    var y: CGFloat
    var x: CGFloat = 0

    static let none = Shadow(color: .clear, radius: 0, y: 0)
    /// The same shadow falling the other way (the right-hand drape's).
    var mirrored: Shadow { Shadow(color: color, radius: radius, y: y, x: -x) }
  }

  // MARK: Surface

  /// The panel's frosted glass, rounded to the panel's corners. The tint, sheen and edge
  /// sit on top of it in the menu itself (MenuSurface). `blending` is .behindWindow in the app,
  /// .withinWindow when rendering offscreen.
  static func glass(blending: NSVisualEffectView.BlendingMode) -> NSVisualEffectView {
    let effect = NSVisualEffectView()
    effect.material = .popover
    effect.blendingMode = blending
    effect.state = .active
    effect.wantsLayer = true
    effect.layer?.cornerRadius = Radius.panel
    effect.layer?.cornerCurve = .continuous
    effect.layer?.masksToBounds = true
    return effect
  }
}

extension View {
  /// Casts one of Theme's shadows.
  func shadow(_ shadow: Theme.Shadow) -> some View {
    self.shadow(color: shadow.color, radius: shadow.radius, x: shadow.x, y: shadow.y)
  }
}
