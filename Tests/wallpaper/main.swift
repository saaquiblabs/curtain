// Checks which wallpapers the desk map shows (Sources/DeskMap/Wallpaper.swift, #70): one fixed picture
// gives a small thumbnail; a folder, a file that isn't an image, a dynamic wallpaper (many
// pictures in one file) and a picture behind macOS's privacy prompts give none, so the tile keeps
// the gradient. `make test` builds it with that one source; touches no display, writes only to a
// temporary folder.
// Built with: Sources/DeskMap/Wallpaper.swift

import AppKit
import ImageIO
import UniformTypeIdentifiers

var failures = 0
func expect(_ ok: Bool, _ what: String) {
  if ok { print("ok    \(what)") } else { failures += 1; print("FAIL  \(what)") }
}

let dir = FileManager.default.temporaryDirectory.appendingPathComponent("curtain-wallpaper-\(getpid())")
try FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
defer { try? FileManager.default.removeItem(at: dir) }
let home = "/Users/someone"

func picture(_ width: Int, _ height: Int) -> CGImage {
  let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                          space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  context.setFillColor(CGColor(red: 0.2, green: 0.4, blue: 0.7, alpha: 1))
  context.fill(CGRect(x: 0, y: 0, width: width, height: height))
  return context.makeImage()!
}

func write(_ name: String, _ type: UTType, frames: Int) -> URL {
  let url = dir.appendingPathComponent(name)
  let destination = CGImageDestinationCreateWithURL(url as CFURL, type.identifier as CFString, frames, nil)!
  for _ in 0..<frames { CGImageDestinationAddImage(destination, picture(3000, 2000), nil) }
  _ = CGImageDestinationFinalize(destination)
  return url
}

let fixed = write("peak.png", .png, frames: 1)
let thumb = Wallpaper.thumbnail(at: fixed, home: home)
expect(thumb != nil, "one fixed picture: a thumbnail")
expect(thumb.map { max($0.width, $0.height) == Wallpaper.thumbnailPixels } ?? false,
       "the thumbnail is small (longest side \(Wallpaper.thumbnailPixels) px), not the full picture")
expect(thumb.map { $0.width > $0.height } ?? false, "the thumbnail keeps the picture's shape")

expect(Wallpaper.thumbnail(at: dir, home: home) == nil, "a folder (change picture): none")
expect(Wallpaper.thumbnail(at: write("dynamic.tiff", .tiff, frames: 2), home: home) == nil,
       "a dynamic wallpaper (many pictures in one file): none")
let text = dir.appendingPathComponent("notes.txt")
try "not a picture".write(to: text, atomically: true, encoding: .utf8)
expect(Wallpaper.thumbnail(at: text, home: home) == nil, "a file that isn't a picture: none")
expect(Wallpaper.thumbnail(at: dir.appendingPathComponent("gone.png"), home: home) == nil, "a missing file: none")
expect(Wallpaper.thumbnail(at: URL(string: "https://example.com/a.png")!, home: home) == nil, "not a file: none")

for place in ["Desktop", "Documents", "Downloads", "Library/Mobile Documents", "Library/CloudStorage"] {
  expect(!Wallpaper.readable("\(home)/\(place)/peak.png", home: home), "~/\(place): not opened (macOS would ask)")
}
expect(!Wallpaper.readable("/Volumes/Photos/peak.png", home: home), "another volume: not opened")
expect(Wallpaper.readable("\(home)/Pictures/peak.png", home: home), "~/Pictures: opened")
expect(Wallpaper.readable("\(home)/Desktop pictures/peak.png", home: home), "a folder only named like Desktop: opened")
expect(Wallpaper.readable("/System/Library/Desktop Pictures/Sonoma.heic", home: home), "macOS's own wallpapers: opened")

if failures > 0 { print("\(failures) failed"); exit(1) }
print("all passed")
