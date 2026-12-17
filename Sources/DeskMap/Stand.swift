// A monitor's stand on the desk map: Lenovo's L-series stand, straight on, as the site and the
// launch film draw it (site/src/devices.ts lenovoStandSVG, owner #68: one stand everywhere, the
// film's). Two silver posts with air between, in a raised hub on a slab foot, lit from the left
// with a lit top edge, a soft shadow under it. Drawn in the site's units, where a landscape monitor
// is 1000 wide; `unit` is points per unit.

import SwiftUI

struct MonitorStand: View {
  /// Points per unit (Theme.Size.standUnit).
  var unit: CGFloat
  /// How far the foot's front edge sits below the monitor's bottom edge, in units.
  var drop: CGFloat

  static let width: CGFloat = 470

  var body: some View {
    Canvas { ctx, _ in
      ctx.scaleBy(x: unit, y: unit)
      let W = Self.width, foot: CGFloat = 48, top = drop - foot, cx = W / 2
      // its shadow on the desk
      let shadow = CGRect(x: cx - W * 0.56, y: drop + 2 - 11, width: W * 1.12, height: 22)
      ctx.fill(Path(ellipseIn: shadow), with: .radialGradient(
        Gradient(colors: [Color(hex: 0x14181F, 0.3), Color(hex: 0x14181F, 0)]),
        center: CGPoint(x: cx, y: drop + 2), startRadius: 0, endRadius: W * 0.56))
      // the hinge block, under the screen
      ctx.fill(Path(roundedRect: CGRect(x: cx - 62, y: -4, width: 124, height: 20), cornerRadius: 4), with: .color(Color(hex: 0xB9BDC2)))
      // the arm: a U-frame, two bars with air between
      for x in [cx - 46, cx + 22] {
        lit(ctx, Path(CGRect(x: x, y: 0, width: 24, height: top + 10)), across: true,
            stops: [(0, 0xB3B7BD), (0.14, 0xE7E9EC), (0.86, 0xE2E4E7), (1, 0xADB1B7)])
      }
      let shade = CGRect(x: cx - 46, y: 0, width: 92, height: min(60, top))
      ctx.fill(Path(shade), with: .linearGradient(Gradient(stops: [.init(color: .black.opacity(0.32), location: 0), .init(color: .black.opacity(0), location: 0.25)]),
                                                  startPoint: CGPoint(x: 0, y: shade.minY), endPoint: CGPoint(x: 0, y: shade.maxY)))
      // the foot: its top face (narrower at the back), the raised hub the arm goes into, its front
      var face = Path()
      face.move(to: CGPoint(x: 14, y: top)); face.addLine(to: CGPoint(x: W - 14, y: top))
      face.addLine(to: CGPoint(x: W, y: top + 22)); face.addLine(to: CGPoint(x: 0, y: top + 22)); face.closeSubpath()
      lit(ctx, face, across: false, stops: [(0, 0xD5D8DC), (1, 0xF3F4F5)])
      var hub = Path()
      hub.move(to: CGPoint(x: cx - 62, y: top + 9))
      hub.addQuadCurve(to: CGPoint(x: cx - 50, y: top - 6), control: CGPoint(x: cx - 62, y: top - 6))
      hub.addLine(to: CGPoint(x: cx + 50, y: top - 6))
      hub.addQuadCurve(to: CGPoint(x: cx + 62, y: top + 9), control: CGPoint(x: cx + 62, y: top - 6))
      hub.addLine(to: CGPoint(x: cx + 62, y: top + 14)); hub.addLine(to: CGPoint(x: cx - 62, y: top + 14)); hub.closeSubpath()
      lit(ctx, hub, across: true, stops: [(0, 0xC3C6CB), (0.4, 0xECEDEF), (1, 0xC0C3C8)])
      var front = Path()
      front.move(to: CGPoint(x: 0, y: top + 22)); front.addLine(to: CGPoint(x: W, y: top + 22))
      front.addLine(to: CGPoint(x: W, y: drop - 7)); front.addQuadCurve(to: CGPoint(x: W - 7, y: drop), control: CGPoint(x: W, y: drop))
      front.addLine(to: CGPoint(x: 7, y: drop)); front.addQuadCurve(to: CGPoint(x: 0, y: drop - 7), control: CGPoint(x: 0, y: drop)); front.closeSubpath()
      lit(ctx, front, across: false, stops: [(0, 0xFAFAFB), (0.18, 0xE1E3E6), (0.75, 0xC9CCD0), (1, 0xB2B6BB)])
      var edge = Path()
      edge.move(to: CGPoint(x: 1, y: top + 22.5)); edge.addLine(to: CGPoint(x: W - 1, y: top + 22.5))
      ctx.stroke(edge, with: .color(.white.opacity(0.85)), lineWidth: 1.2)
    }
    .frame(width: Self.width * unit, height: (drop + 14) * unit)
    .allowsHitTesting(false)
    .accessibilityHidden(true)
  }

  /// A face in its own colours, then the film's light over it: a key light from the left falling
  /// off to the right, and a lit top edge.
  private func lit(_ ctx: GraphicsContext, _ path: Path, across: Bool, stops: [(CGFloat, UInt32)]) {
    let r = path.boundingRect
    let x0 = CGPoint(x: r.minX, y: r.midY), x1 = CGPoint(x: r.maxX, y: r.midY)
    let y0 = CGPoint(x: r.midX, y: r.minY), y1 = CGPoint(x: r.midX, y: r.maxY)
    ctx.fill(path, with: .linearGradient(Gradient(stops: stops.map { .init(color: Color(hex: $0.1), location: $0.0) }),
                                         startPoint: across ? x0 : y0, endPoint: across ? x1 : y1))
    ctx.fill(path, with: .linearGradient(Gradient(stops: [
      .init(color: .black.opacity(0.3), location: 0), .init(color: .white.opacity(0.55), location: 0.22),
      .init(color: .white.opacity(0), location: 0.45), .init(color: .black.opacity(0.12), location: 0.8),
      .init(color: .black.opacity(0.38), location: 1)]), startPoint: x0, endPoint: x1))
    ctx.fill(path, with: .linearGradient(Gradient(stops: [
      .init(color: .white.opacity(0.35), location: 0), .init(color: .white.opacity(0), location: 0.12),
      .init(color: .black.opacity(0.25), location: 1)]), startPoint: y0, endPoint: y1))
  }
}

private extension Color {
  init(hex: UInt32, _ alpha: Double = 1) {
    self.init(.sRGB, red: Double((hex >> 16) & 0xFF) / 255, green: Double((hex >> 8) & 0xFF) / 255,
              blue: Double(hex & 0xFF) / 255, opacity: alpha)
  }
}
