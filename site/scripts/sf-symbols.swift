// Exports the SF Symbols the launch page uses (#69) to public/sf/<name>.svg, as vectors: SwiftUI's
// renderer writes each symbol's outlines to a PDF (scripts/sf-svg.mjs turns those into SVG paths),
// for CSS to use as a mask (`mask-image`), so a symbol takes any colour, like a font icon, and stays
// as crisp as the real menu bar's at any size and on any screen (owner, #70 round 9: the menu bar's
// symbols, scaled-down pictures until then, looked soft beside the Mac's own).
// Owner's call (2026-12-11): the desktop uses Apple's own symbols, as the app itself does.
//
//   cd site && npm run sf
import SwiftUI

let symbols: [(String, Font.Weight)] = [
  // the menu bar
  ("apple.logo", .medium), ("curtains.open", .regular), ("curtains.closed", .regular), ("switch.2", .medium),
  ("wifi", .medium), ("magnifyingglass", .medium),
  ("moon.fill", .medium), ("sun.max.fill", .medium),
  // the desktop, the Dock and the banner
  ("arrow.down", .semibold), ("hand.raised.fill", .medium), ("sparkles", .medium), ("keyboard.fill", .medium),
  ("power", .semibold), ("xmark", .semibold), ("photo.on.rectangle.angled", .medium),
  // Curtain's menu, as the app draws it (Sources/Menu, Sources/Banner/Banner.swift)
  ("laptopcomputer", .regular), ("display", .regular), ("cable.connector", .medium), ("cable.connector.slash", .medium),
  ("sun.min.fill", .medium),
  // the menu bar's status items, from the visitor's own laptop where the browser says (#69)
  ("battery.0percent", .regular), ("wifi.slash", .medium), ("network", .medium), ("antenna.radiowaves.left.and.right", .medium),
  // icons beside menu items, as Tahoe puts them there
  ("gearshape", .regular), ("arrow.down.circle", .regular), ("info.circle", .regular), ("macwindow", .regular), ("macwindow.badge.plus", .regular),
  ("xmark.square", .regular), ("minus.square", .regular), ("arrow.uturn.backward", .regular), ("document.on.document", .regular),
  ("document.on.clipboard", .regular), ("trash", .regular), ("photo", .regular), ("questionmark.circle", .regular),
  ("exclamationmark.bubble", .regular), ("lock", .regular), ("arrow.uturn.left", .regular), ("folder", .regular), ("chevron.right", .semibold), ("checkmark", .semibold),
  // the notch's recitation player
  ("play.fill", .medium), ("pause.fill", .medium), ("backward.fill", .medium), ("forward.fill", .medium), ("book.closed.fill", .medium),
  ("speaker.fill", .medium), ("speaker.wave.3.fill", .medium), ("speaker.slash.fill", .medium),
  ("chevron.up.chevron.down", .semibold),
  // the battery's charging bolt, drawn over the level as macOS does (#69)
  ("bolt.fill", .heavy),
  // the launch film's pointer over a button (#70): the pointing hand, as macOS shows it over links and buttons
  ("hand.point.up.left.fill", .regular),
  // the film's cold open (#70 v9): the Touch ID prompt on the monitor
  ("touchid", .regular), ("mic.fill", .regular), ("rectangle.3.group", .regular),
]

let out = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : NSTemporaryDirectory() + "sf-pdf")
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

MainActor.assumeIsolated {
  for (name, weight) in symbols {
    guard NSImage(systemSymbolName: name, accessibilityDescription: nil) != nil else { fputs("no symbol \(name)\n", stderr); exit(1) }
    let r = ImageRenderer(content: Image(systemName: name).symbolRenderingMode(.monochrome).font(.system(size: 32, weight: weight)).foregroundStyle(.black))
    r.render { size, draw in
      var box = CGRect(origin: .zero, size: size)
      let ctx = CGContext(out.appendingPathComponent("\(name).pdf") as CFURL, mediaBox: &box, nil)!
      ctx.beginPDFPage(nil); draw(ctx); ctx.endPDFPage(); ctx.closePDF()
      print(name, size.width, "×", size.height)
    }
  }
}
print(out.path)
