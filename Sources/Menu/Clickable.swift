// Hover and the pointer over the menu's controls (#10): whether the pointer is over a view, the
// hover-preview switch for `make renders`, and `.clickable()`, which shows the hand.

import SwiftUI

/// Whether the pointer is over a view. (No `@State` with the command line tools.)
final class Hover: ObservableObject {
  @Published var isHovered = false
}

/// Draws every control as if the pointer were over it, so `make renders` can show hover states.
private struct HoverPreview: EnvironmentKey { static let defaultValue = false }
extension EnvironmentValues {
  var hoverPreview: Bool {
    get { self[HoverPreview.self] }
    set { self[HoverPreview.self] = newValue }
  }
}

extension View {
  /// The pointing hand over a control you can click, the arrow while it's disabled (#10). One
  /// modifier for every control in the menu.
  func clickable() -> some View { modifier(Clickable()) }
}

private struct Clickable: ViewModifier {
  @Environment(\.isEnabled) private var isEnabled

  func body(content: Content) -> some View {
    content.background(CursorArea(pointer: Pointer.over(clickable: true, enabled: isEnabled)))
  }
}

/// An AppKit view behind the control that shows the hand over it. Two ways, because the menu is a
/// non-activating panel and Curtain usually isn't the active app: a cursor rectangle (the window
/// puts the arrow back outside it), and an always-active tracking area that sets the hand on
/// entering and moving and the arrow on leaving. If the control goes away under the pointer (a
/// pill that swaps, a slider that goes when its screen turns off) the arrow comes back, so the
/// hand can't get stuck the way a pushed cursor can. It never takes clicks.
private struct CursorArea: NSViewRepresentable {
  var pointer: Pointer

  func makeNSView(context: Context) -> CursorView { CursorView() }
  func updateNSView(_ view: CursorView, context: Context) { view.pointer = pointer }

  final class CursorView: NSView {
    var pointer = Pointer.arrow {
      didSet {
        guard pointer != oldValue else { return }
        window?.invalidateCursorRects(for: self)
        if inside { show() }
      }
    }
    private var inside = false

    override func hitTest(_ point: NSPoint) -> NSView? { nil }

    override func resetCursorRects() {
      if pointer == .hand { addCursorRect(bounds, cursor: .pointingHand) }
    }

    override func updateTrackingAreas() {
      super.updateTrackingAreas()
      trackingAreas.forEach(removeTrackingArea)
      addTrackingArea(NSTrackingArea(rect: .zero, options: [.mouseEnteredAndExited, .mouseMoved, .activeAlways, .inVisibleRect],
                                     owner: self))
    }

    override func mouseEntered(with event: NSEvent) { inside = true; show() }
    override func mouseMoved(with event: NSEvent) { if inside { show() } }
    override func mouseExited(with event: NSEvent) { inside = false; NSCursor.arrow.set() }

    override func viewWillMove(toWindow newWindow: NSWindow?) {
      if newWindow == nil && inside { inside = false; NSCursor.arrow.set() }
      super.viewWillMove(toWindow: newWindow)
    }

    private func show() { (pointer == .hand ? NSCursor.pointingHand : NSCursor.arrow).set() }
  }
}
