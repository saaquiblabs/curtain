// The menu's cloth: its frosted surface, woven threads, a capsule outline and the stitched divider,
// drawn from Theme. The Turn back on banner wears the same surface.

import SwiftUI

/// The panel over the frosted glass: a linen (or graphite) tint, a sheen from the top, a light edge.
struct MenuSurface: View {
  var body: some View {
    let shape = RoundedRectangle(cornerRadius: Theme.Radius.panel, style: .continuous)
    ZStack {
      shape.fill(Theme.panel)
      shape.fill(LinearGradient(colors: Theme.panelSheen, startPoint: .top, endPoint: Theme.panelSheenEnd))
    }
    .clipShape(shape)
    .overlay(shape.strokeBorder(Theme.panelEdge, lineWidth: 1))
  }
}

/// Evenly spaced threads, for weaves and sheers. Vertical threads run top to bottom.
struct Threads: Shape {
  var step: CGFloat
  var width: CGFloat
  var axis: Axis

  func path(in rect: CGRect) -> Path {
    var path = Path()
    var at: CGFloat = 0
    while at < (axis == .vertical ? rect.width : rect.height) {
      path.addRect(axis == .vertical ? CGRect(x: rect.minX + at, y: rect.minY, width: width, height: rect.height)
                                     : CGRect(x: rect.minX, y: rect.minY + at, width: rect.width, height: width))
      at += step
    }
    return path
  }
}

/// A capsule's 1 pt outline, drawn as a filled ring. (Stroking a fully rounded shape leaves
/// stray ticks at its ends when the menu is rendered offscreen; a fill doesn't.)
struct CapsuleOutline: View {
  var color: Color

  var body: some View {
    Ring().fill(color, style: FillStyle(eoFill: true))
  }

  private struct Ring: Shape {
    func path(in rect: CGRect) -> Path {
      var path = Capsule().path(in: rect)
      path.addPath(Capsule().path(in: rect.insetBy(dx: 1, dy: 1)))
      return path
    }
  }
}

/// The divider: a stitched, dashed thread.
struct StitchedThread: View {
  var body: some View {
    Stitch()
      .stroke(Theme.thread, style: StrokeStyle(lineWidth: 1, dash: Theme.Size.stitch))
      .opacity(Theme.threadOpacity)
      .frame(height: 1)
  }

  private struct Stitch: Shape {
    func path(in rect: CGRect) -> Path {
      Path { $0.move(to: CGPoint(x: rect.minX, y: rect.midY)); $0.addLine(to: CGPoint(x: rect.maxX, y: rect.midY)) }
    }
  }
}
