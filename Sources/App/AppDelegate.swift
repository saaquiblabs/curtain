// Curtain at launch: the screens and keys start, the menu bar icon shows whether a screen is off
// and opens the menu (MenuController), and the Turn back on banner follows Turn off. On quit every
// screen comes back.

import AppKit
import Combine

final class AppDelegate: NSObject, NSApplicationDelegate {
  private var statusItem: NSStatusItem!
  private var watcher: AnyCancellable?
  private var menu: MenuController!
  private let banner = TurnBackOnBanner(screens: .shared)

  func applicationDidFinishLaunching(_: Notification) {
    Fonts.register(from: Bundle.main.resourceURL?.appendingPathComponent("Fonts")) // before the menu first draws
    Screens.shared.start()
    Keys.shared.start()
    menu = MenuController()
    // After Turn off, a banner on the screen you're on offers to undo it, menu open or not (#27).
    Screens.shared.didTurnOff = { [weak self] ids in self?.banner.show(justOff: ids) }
    Screens.shared.willReconfigure = { [weak self] id, disconnecting in
      self?.menu.willReconfigure(id, disconnecting: disconnecting)
    }

    statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
    statusItem.button?.action = #selector(toggleMenu)
    statusItem.button?.target = self
    watcher = Screens.shared.$all.receive(on: RunLoop.main).sink { [weak self] all in
      let drawn = all.contains(where: \.isOff)
      let image = NSImage(systemSymbolName: drawn ? "curtains.closed" : "curtains.open",
                          accessibilityDescription: Wording.menuBarIcon(off: all.filter(\.isOff).count, total: all.count))
      image?.isTemplate = true
      self?.statusItem.button?.image = image
      self?.menu.screensChanged()
    }
    // `--show` opens the menu at launch: for screenshots, and for menu bars so full that the
    // icon is hidden.
    if CommandLine.arguments.contains("--show") {
      DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { self.menu.openMenu() }
    }
  }

  @objc private func toggleMenu() { menu.iconClicked() }

  /// Quit, logout or restart: every screen back on, backlights and colours restored.
  func applicationWillTerminate(_: Notification) {
    Screens.shared.restoreEverything()
  }
}
