// What macOS says about a display, by its ID: its NSScreen, a UUID that survives reconnects, the
// name the menu shows, and a line for the log (the desk check, #46).

import AppKit
import CoreGraphics

extension Screens {
  /// Each display: its ID, vendor and model, whether it's the MacBook or macOS's stand-in, and the
  /// top of its colour curve (1 is full; less is darker).
  static func describe(_ ids: [CGDirectDisplayID]) -> String {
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

  static func uuid(_ id: CGDirectDisplayID) -> String {
    guard let ref = CGDisplayCreateUUIDFromDisplayID(id)?.takeRetainedValue() else { return "display-\(id)" }
    return CFUUIDCreateString(nil, ref) as String
  }

  static func name(_ id: CGDirectDisplayID) -> String {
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
