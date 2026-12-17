// One screen Curtain knows about: what it is, how its brightness is set, and whether it's off.
// Screens finds them, keeps them and changes them; the menu observes them. The DDC fields are
// Screens' bookkeeping (DDCWriter), not for the views.

import AppKit
import CoreGraphics

final class Screen: ObservableObject, Identifiable {
  enum Control { case apple, ddc, software }

  let id: CGDirectDisplayID
  let uuid: String
  let name: String
  let isBuiltin: Bool
  /// How its brightness is set. Only Screens changes it (a monitor found to ignore DDC goes to software).
  @Published var control: Control
  let ddc: CFTypeRef?
  var ddcMax: UInt16 = 100
  /// The monitor's DDC brightness when Curtain found it, and whether a write has been seen to land.
  var ddcAtLaunch: UInt16?
  var ddcVerified = false
  /// Curtain's own recent brightness writes, so macOS reporting them back isn't taken as news.
  var echo = BrightnessEcho()
  /// The screen's own calibrated colour curve (from its ColorSync profile). Software dimming
  /// scales this curve, so colours stay true; writing a plain curve shifted them blue.
  var calibration: Curve?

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

  init(id: CGDirectDisplayID, uuid: String, name: String, isBuiltin: Bool, control: Control, ddc: CFTypeRef?) {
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
