// Each screen's own wallpaper on the desk map (#70, owner 2026-12-16), in place of the dusk
// gradient. macOS tells an app the picture only when a screen has one fixed wallpaper
// (NSWorkspace.desktopImageURL): for "change picture" it gives the folder, and a dynamic
// wallpaper is one file holding many pictures. Those, and anything that can't be read without
// asking, keep the gradient.
//
// Read on this Mac only, as a small thumbnail kept in memory; nothing is stored or sent.

import AppKit
import ImageIO

enum Wallpaper {
  /// The thumbnail's longest side in pixels: a tile is at most ~120 points wide, at 2x.
  static let thumbnailPixels = 320

  /// Whether Curtain may open the file at all. Desktop, Documents, Downloads, iCloud Drive and
  /// other volumes are behind macOS's privacy prompts ("Curtain would like to access files in
  /// your Desktop folder"); a menu-bar picture is never worth that, so those keep the gradient.
  static func readable(_ path: String, home: String) -> Bool {
    let guarded = ["Desktop", "Documents", "Downloads", "Library/Mobile Documents", "Library/CloudStorage"]
    if guarded.contains(where: { path == "\(home)/\($0)" || path.hasPrefix("\(home)/\($0)/") }) { return false }
    return !path.hasPrefix("/Volumes/")
  }

  /// A small copy of the picture at `url`, or nil when it isn't one fixed picture: a folder, a
  /// file that isn't an image, or a dynamic wallpaper (more than one picture in the file).
  static func thumbnail(at url: URL, home: String = NSHomeDirectory()) -> CGImage? {
    guard url.isFileURL, readable(url.standardizedFileURL.path, home: home) else { return nil }
    var isDirectory: ObjCBool = false
    guard FileManager.default.fileExists(atPath: url.path, isDirectory: &isDirectory), !isDirectory.boolValue,
          let source = CGImageSourceCreateWithURL(url as CFURL, nil),
          CGImageSourceGetCount(source) == 1 else { return nil }
    let options: [CFString: Any] = [
      kCGImageSourceCreateThumbnailFromImageAlways: true,
      kCGImageSourceCreateThumbnailWithTransform: true,
      kCGImageSourceThumbnailMaxPixelSize: thumbnailPixels,
    ]
    return CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary)
  }
}

/// The wallpapers of the screens, by display, read again each time the menu opens. A picture is
/// decoded only when its file or date changed. A screen that's disconnected keeps its last one.
final class Wallpapers: ObservableObject {
  static let shared = Wallpapers()

  @Published private(set) var images: [CGDirectDisplayID: CGImage] = [:]
  /// What each display's picture was read from: its file and that file's date.
  private var read: [CGDirectDisplayID: String] = [:]
  private let queue = DispatchQueue(label: "curtain.wallpapers", qos: .utility)

  init() {}

  /// Made-up wallpapers for drawing the menu (Tools/render-menu); nothing on this Mac is read.
  init(preview images: [CGDirectDisplayID: CGImage]) { self.images = images }

  func refresh() {
    for screen in NSScreen.screens {
      guard let id = screen.deviceDescription[NSDeviceDescriptionKey("NSScreenNumber")] as? CGDirectDisplayID else { continue }
      let url = NSWorkspace.shared.desktopImageURL(for: screen)
      let date = url.flatMap { try? $0.resourceValues(forKeys: [.contentModificationDateKey]).contentModificationDate }
      let key = url.map { "\($0.path) \(date?.timeIntervalSince1970 ?? 0)" } ?? ""
      guard read[id] != key else { continue }
      read[id] = key
      queue.async { [weak self] in
        let image = url.flatMap { Wallpaper.thumbnail(at: $0) }
        DispatchQueue.main.async {
          guard let self, self.read[id] == key else { return } // changed again meanwhile
          self.images[id] = image
        }
      }
    }
  }
}
