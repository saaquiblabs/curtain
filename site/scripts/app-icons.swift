// Exports the real app and file icons the launch page's Mac uses (#69) to site/.cache/icons/<name>.png,
// 160 px square (the Dock's 57 pt tile magnified to 76, at 2×, with a little to spare). Taken from
// the apps installed on this Mac, as macOS hands them to the Dock (NSWorkspace), so they're Apple's
// and each app maker's own artwork, not redrawn. Owner's call (2026-12-11, on #69): use the real
// icons and accept that they're those companies' artwork.
//
//   swift site/scripts/app-icons.swift        (from the repo root; then `npm run icons` squeezes them)
import AppKit
import UniformTypeIdentifiers

let px = 160
let out = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("../.cache/icons")
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)

// name on the page ← where macOS keeps it
let apps: [(String, String)] = [
  ("finder", "/System/Library/CoreServices/Finder.app"),
  ("apps", "/System/Applications/Apps.app"),
  ("safari", "/System/Cryptexes/App/System/Applications/Safari.app"),
  ("messages", "/System/Applications/Messages.app"),
  ("mail", "/System/Applications/Mail.app"),
  ("maps", "/System/Applications/Maps.app"),
  ("photos", "/System/Applications/Photos.app"),
  ("facetime", "/System/Applications/FaceTime.app"),
  ("calendar", "/System/Applications/Calendar.app"),
  ("notes", "/System/Applications/Notes.app"),
  ("music", "/System/Applications/Music.app"),
  ("appstore", "/System/Applications/App Store.app"),
  ("settings", "/System/Applications/System Settings.app"),
  ("downloads", "/System/Library/CoreServices/CoreTypes.bundle/Contents/Resources/DownloadsFolder.icns"),
]
var icons: [(String, NSImage)] = apps.map { name, path in
  guard FileManager.default.fileExists(atPath: path) else { fputs("missing \(path)\n", stderr); exit(1) }
  return (name, path.hasSuffix(".icns") ? NSImage(contentsOfFile: path)! : NSWorkspace.shared.icon(forFile: path))
}
icons.append(("trash", NSImage(named: NSImage.trashEmptyName)!))
icons.append(("trash-full", NSImage(named: NSImage.trashFullName)!))
// the files on the desktop the visitor can throw away
icons.append(("doc-png", NSWorkspace.shared.icon(for: .png)))
icons.append(("doc-pdf", NSWorkspace.shared.icon(for: .pdf)))
icons.append(("doc-zip", NSWorkspace.shared.icon(for: .zip)))
icons.append(("folder", NSWorkspace.shared.icon(for: .folder)))

for (name, img) in icons {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: px, pixelsHigh: px, bitsPerSample: 8, samplesPerPixel: 4,
                             hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  rep.size = NSSize(width: px / 2, height: px / 2)
  NSGraphicsContext.saveGraphicsState()
  NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSGraphicsContext.current!.imageInterpolation = .high
  img.draw(in: NSRect(x: 0, y: 0, width: px / 2, height: px / 2))
  NSGraphicsContext.restoreGraphicsState()
  try rep.representation(using: .png, properties: [:])!.write(to: out.appendingPathComponent("\(name).png"))
  print(name)
}
