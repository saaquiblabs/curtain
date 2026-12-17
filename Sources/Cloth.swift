import SwiftUI

// One drape's cloth, drawn the way the launch film draws its drapes (#68, ported from the film's
// DRAPE_FRAG shader, site/scripts/film/launch.html): folds of uneven width and depth, each lit on
// one side and shaded on the other, its crease leaning a little lower down; pinched tight under a
// hem of eyelets and looser below; bunched (narrower, deeper) while the drape is drawn back and
// spreading as it closes. The eyelets keep their size and shape as the folds bunch, so the cloth
// is drawn at each step of the motion rather than squeezed.

struct Cloth: View, Animatable {
  /// How far the drape is drawn across its half: 0 gathered at its edge, 1 closed.
  var closed: Double
  /// Fold widths against a row's (a tile's are narrower).
  var folds: CGFloat
  /// Hangs from the leading edge (the left drape); the other is its mirror image.
  var leading: Bool

  var animatableData: Double {
    get { closed }
    set { closed = newValue }
  }

  var body: some View {
    Canvas { context, size in
      var ctx = context
      if !leading {
        ctx.translateBy(x: size.width, y: 0)
        ctx.scaleBy(x: -1, y: 1)
      }
      Cloth.draw(in: ctx, size: size, closed: max(Theme.Size.gathered, closed), folds: folds,
                 seed: leading ? 1 : 71)
    }
  }

  /// A steady pseudo-random number in 0..<1 for `n` (the film's hash), so the cloth is the same
  /// every time it's drawn.
  static func noise(_ n: Double) -> Double {
    let s = sin(n * 127.1 + 0.7) * 43758.5453
    return s - s.rounded(.down)
  }

  /// One fold: where it starts across the full (closed) width, how wide it is, how deep it is,
  /// where its crest sits inside it (0.5 the middle), and how far its left crease leans at the foot.
  struct Fold {
    var x: CGFloat, width: CGFloat, depth: Double, crest: Double, lean: CGFloat
  }

  /// The folds across a drape `width` wide when closed: the theme's uneven widths, each nudged
  /// further, until the width is filled.
  static func folds(width: CGFloat, scale: CGFloat, seed: Double) -> [Fold] {
    var out: [Fold] = []
    var x: CGFloat = 0
    var i = 0
    while x < width + 1, i < 400 {
      let n = Double(i) + seed * 3.1
      let base = Theme.Size.folds[i % Theme.Size.folds.count] * scale
      let w = base * CGFloat(0.8 + 0.45 * noise(n + 11))
      out.append(Fold(x: x, width: w, depth: 0.55 + 0.45 * noise(n),
                      crest: 0.5 + (noise(n + 5) - 0.5) * 0.35,
                      lean: (CGFloat(noise(n + 23)) - 0.5) * 0.7 * w))
      x += w
      i += 1
    }
    return out
  }

  static func draw(in context: GraphicsContext, size: CGSize, closed c: Double, folds scale: CGFloat, seed: Double) {
    let w = size.width * CGFloat(c), h = size.height
    guard w > 0.5, h > 0.5 else { return }
    let hem = Theme.Size.hem * max(scale, Theme.Size.hemMinScale)
    let pinchFoot = min(h, max(hem * 3.5, h * 0.32))
    let r = hem * Theme.Size.eyeletRadius
    let mean = Theme.Size.folds.reduce(0, +) / CGFloat(Theme.Size.folds.count) * scale
    // Folds bunch no tighter than their eyelets, which stop when they touch; past that the rest of
    // the cloth gathers beyond the outer edge, so the cloth is set from its leading edge.
    let k = max(CGFloat(c), r >= 0.8 ? 3.2 * r / mean : 0)
    let all = folds(width: size.width, scale: scale, seed: seed)
    // Bunched folds stand deeper and cast more shade (the film: depth × 1.8 when gathered).
    let bunch = 0.85 + 0.55 * (1 - min(c, Double(k)))

    var ctx = context
    ctx.clip(to: Path(CGRect(x: 0, y: 0, width: w, height: h)))   // the last fold ends at the edge
    ctx.fill(Path(CGRect(x: 0, y: 0, width: w, height: h)), with: .color(Theme.pleatLight))
    ctx.translateBy(x: w - size.width * k, y: 0)
    let o = w - size.width * k

    for (i, f) in all.enumerated() {
      let x0 = f.x * k, x1 = (f.x + f.width) * k
      if x0 + o > w { break }
      if x1 + o < -f.width { continue }
      let l0 = f.lean * k, l1 = (i + 1 < all.count ? all[i + 1].lean : 0) * k
      // The fold's outline: its two creases run straight under the hem, then lean as they fall.
      var p = Path()
      p.move(to: CGPoint(x: x0, y: 0))
      p.addLine(to: CGPoint(x: x0, y: hem))
      p.addQuadCurve(to: CGPoint(x: x0 + l0, y: h), control: CGPoint(x: x0 + l0 * 0.1, y: h * 0.6))
      p.addLine(to: CGPoint(x: x1 + l1, y: h))
      p.addQuadCurve(to: CGPoint(x: x1, y: hem), control: CGPoint(x: x1 + l1 * 0.1, y: h * 0.6))
      p.addLine(to: CGPoint(x: x1, y: 0))
      p.closeSubpath()
      // Lit from the upper left: the valley dark, the left flank catching the light, the crest
      // bright, the right flank in shade.
      let v = min(1, f.depth * bunch)
      let cr = f.crest
      let shade = Gradient(stops: [
        .init(color: Theme.pleatDark.opacity(v), location: 0),
        .init(color: Theme.pleatDark.opacity(v * 0.18), location: max(0.05, cr - 0.22)),
        .init(color: Theme.pleatDark.opacity(0), location: cr),
        .init(color: Theme.pleatDark.opacity(v * 0.5), location: min(0.95, cr + 0.24)),
        .init(color: Theme.pleatDark.opacity(v), location: 1),
      ])
      let mid = (l0 + l1) * 0.25
      ctx.fill(p, with: .linearGradient(shade, startPoint: CGPoint(x: x0 + mid, y: 0),
                                        endPoint: CGPoint(x: x1 + mid, y: 0)))
      // Tight at the eyelets: each valley runs deep just under the hem and eases out lower down.
      // (a soft shadow, long and narrow, hanging from the hem)
      let half = max(0.5, min(f.width * k, f.width) * 0.34), long = max(1, pinchFoot - hem)
      var pinch = ctx
      pinch.translateBy(x: x0, y: hem)
      pinch.scaleBy(x: half / long, y: 1)
      pinch.fill(Path(CGRect(x: -long, y: 0, width: 2 * long, height: long)), with: .radialGradient(
        Gradient(stops: [.init(color: Theme.pleatDark.opacity(0.55 * v), location: 0),
                         .init(color: Theme.pleatDark.opacity(0.24 * v), location: 0.45),
                         .init(color: Theme.pleatDark.opacity(0), location: 1)]),
        center: .zero, startRadius: 0, endRadius: long))
    }

    // The hem along the top, and its stitching.
    ctx.fill(Path(CGRect(x: -o, y: 0, width: w, height: hem)), with: .color(Theme.clothHem))
    var stitch = Path()
    stitch.move(to: CGPoint(x: -o, y: hem))
    stitch.addLine(to: CGPoint(x: w - o, y: hem))
    ctx.stroke(stitch, with: .color(Theme.clothStitch),
               style: StrokeStyle(lineWidth: max(0.5, hem * 0.09), dash: [hem * 0.45, hem * 0.3]))

    // An eyelet on each crest, the same size however tight the folds: metal, lit from the upper left.
    if r >= 0.8 {
      for f in all {
        let ex = (f.x + f.width * CGFloat(f.crest)) * k
        if ex + o + r > w { break }
        if ex + o < -r { continue }
        let ring = CGRect(x: ex - r, y: hem * 0.5 - r, width: 2 * r, height: 2 * r)
        ctx.fill(Path(ellipseIn: ring), with: .linearGradient(
          Gradient(colors: [Theme.eyeletLight, Theme.eyeletDark]),
          startPoint: CGPoint(x: ring.minX, y: ring.minY), endPoint: CGPoint(x: ring.maxX, y: ring.maxY)))
        ctx.fill(Path(ellipseIn: ring.insetBy(dx: r * 0.45, dy: r * 0.45)), with: .color(Theme.eyeletHole))
      }
    }

    // The leading edge: the cloth turns away from the light, with a fine bright rim.
    ctx.translateBy(x: -o, y: 0)
    let edge = Theme.Size.clothEdge * max(scale, Theme.Size.hemMinScale)
    ctx.fill(Path(CGRect(x: max(0, w - edge), y: 0, width: min(edge, w), height: h)), with: .linearGradient(
      Gradient(colors: [Theme.pleatDark.opacity(0), Theme.pleatDark.opacity(0.35)]),
      startPoint: CGPoint(x: w - edge, y: 0), endPoint: CGPoint(x: w, y: 0)))
    ctx.fill(Path(CGRect(x: w - 0.75, y: 0, width: 0.75, height: h)), with: .color(Theme.clothRim))
  }
}
