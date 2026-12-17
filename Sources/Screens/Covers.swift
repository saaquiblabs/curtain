// The black windows over screens that are turned off (quick off): above everything, on every
// Space, they block clicks while the screen is black. Screens shows one once a screen's fade to
// black ends and hides it when the screen comes back or goes away.

import AppKit

final class Covers {
  private var windows: [CGDirectDisplayID: NSWindow] = [:]

  /// The screens covered right now.
  var covered: [CGDirectDisplayID] { Array(windows.keys) }

  /// Covers the screen, or fits its cover to it again (display changes can move a screen). A
  /// screen macOS doesn't show gets none.
  func show(on id: CGDirectDisplayID) {
    guard let ns = Screens.nsScreen(id) else { return }
    let window = windows[id] ?? {
      let w = NSWindow(contentRect: ns.frame, styleMask: .borderless, backing: .buffered, defer: false)
      w.backgroundColor = .black
      w.isOpaque = true
      w.hasShadow = false
      w.isReleasedWhenClosed = false
      w.level = NSWindow.Level(rawValue: Int(CGShieldingWindowLevel()))
      w.collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary, .ignoresCycle]
      return w
    }()
    window.setFrame(ns.frame, display: true)
    window.orderFrontRegardless()
    windows[id] = window
  }

  func hide(_ id: CGDirectDisplayID) {
    windows[id]?.orderOut(nil)
    windows[id] = nil
  }
}
