// Exports the SF Symbols the launch page's Mac desktop uses (#69) to public/sf/<name>.png: white on
// transparent at 3× a 32 pt symbol, for CSS to use as a mask (`mask-image`), so a symbol takes any
// colour, like a font icon. macOS draws SF Symbols only as pixels outside an app, hence pictures.
// Owner's call (2026-12-11): the desktop uses Apple's own symbols, as the app itself does.
//
//   swift site/scripts/sf-symbols.swift        (from the repo root; then `npm run sf` squeezes them)
import AppKit

let symbols: [(String, NSFont.Weight)] = [
  // the menu bar
  ("apple.logo", .medium), ("curtains.open", .regular), ("curtains.closed", .regular), ("switch.2", .medium),
  ("wifi", .medium), ("battery.100percent", .regular), ("magnifyingglass", .medium),
  ("moon.fill", .medium), ("sun.max.fill", .medium),
  // the desktop, the Dock and the banner
  ("arrow.down", .semibold), ("hand.raised.fill", .medium), ("sparkles", .medium), ("keyboard.fill", .medium),
  ("power", .semibold), ("xmark", .semibold), ("photo.on.rectangle.angled", .medium),
  // Curtain's menu, as the app draws it (Sources/UI.swift, Banner.swift)
  ("laptopcomputer", .regular), ("display", .regular), ("cable.connector", .medium), ("cable.connector.slash", .medium),
  ("sun.min.fill", .medium),
  // the menu bar's status items, from the visitor's own laptop where the browser says (#69)
  ("battery.0percent", .regular), ("battery.25percent", .regular), ("battery.50percent", .regular), ("battery.75percent", .regular),
  ("battery.100percent.bolt", .regular), ("wifi.slash", .medium), ("network", .medium), ("antenna.radiowaves.left.and.right", .medium),
  // icons beside menu items, as Tahoe puts them there
  ("gearshape", .regular), ("arrow.down.circle", .regular), ("info.circle", .regular), ("macwindow", .regular), ("macwindow.badge.plus", .regular),
  ("xmark.square", .regular), ("minus.square", .regular), ("arrow.uturn.backward", .regular), ("document.on.document", .regular),
  ("document.on.clipboard", .regular), ("trash", .regular), ("photo", .regular), ("questionmark.circle", .regular),
  ("exclamationmark.bubble", .regular), ("lock", .regular), ("arrow.uturn.left", .regular), ("folder", .regular), ("chevron.right", .semibold), ("checkmark", .semibold),
  // the notch's recitation player
  ("play.fill", .medium), ("pause.fill", .medium), ("backward.fill", .medium), ("forward.fill", .medium), ("book.closed.fill", .medium),
  ("speaker.fill", .medium), ("speaker.wave.3.fill", .medium), ("speaker.slash.fill", .medium),
]

let out = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../public/sf")
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

for (name, weight) in symbols {
  let cfg = NSImage.SymbolConfiguration(pointSize: 32, weight: weight)
  guard let img = NSImage(systemSymbolName: name, accessibilityDescription: nil)?.withSymbolConfiguration(cfg) else {
    fputs("no symbol \(name)\n", stderr); exit(1)
  }
  let size = img.size, scale: CGFloat = 3
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(ceil(size.width * scale)), pixelsHigh: Int(ceil(size.height * scale)),
                             bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false,
                             colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = size
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  img.draw(in: NSRect(origin: .zero, size: size))
  NSColor.white.set()
  NSRect(origin: .zero, size: size).fill(using: .sourceIn) // white where the symbol is
  NSGraphicsContext.restoreGraphicsState()
  try rep.representation(using: .png, properties: [:])!.write(to: out.appendingPathComponent("\(name).png"))
  print(name, Int(size.width * scale), "×", Int(size.height * scale))
}
