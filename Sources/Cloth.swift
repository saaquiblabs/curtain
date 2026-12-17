import SwiftUI

// One drape's cloth (#68): the launch film's drapes, the same shader the site runs (its DRAPE_FRAG,
// site/src/cloth.ts), worked out here pixel by pixel into a picture. Fluted, frosted glass hung by
// eyelets set evenly along a hem, one on each fold; the folds pinched tight there and falling freely
// lower down, each its own depth and lean, so the randomness grows towards the foot; lit from the
// folds' real slope, with fine ribs. A picture is made once for each size, look and how far the
// drape is drawn (closed, or halfway for a tile's preview) and kept; in between, the motion squeezes
// the nearest one, so moving costs nothing. Pictures, not a GPU view, so the menu's renders show it.

struct Cloth: View, Animatable {
  /// How far the drape is drawn across its half: 0 gathered at its edge, 1 closed.
  var closed: Double
  /// Fold widths against a row's (a tile's are narrower).
  var folds: CGFloat
  /// Hangs from the leading edge (the left drape); the other is its mirror image.
  var leading: Bool

  @Environment(\.colorScheme) private var scheme
  @Environment(\.displayScale) private var displayScale

  var animatableData: Double {
    get { closed }
    set { closed = newValue }
  }

  var body: some View {
    GeometryReader { geo in
      let c = max(Theme.Size.gathered, closed)
      // closed, or halfway (a tile's preview): the two pictures the motion squeezes between
      let rest: Double = c > 0.75 ? 1 : 0.5
      if let picture = Cloth.picture(width: geo.size.width, height: geo.size.height, drawn: rest, folds: folds,
                                     seed: leading ? 1 : 71, dark: scheme == .dark, scale: displayScale) {
        Image(decorative: picture, scale: displayScale)
          .resizable()
          .frame(width: geo.size.width * rest, height: geo.size.height)
          .scaleEffect(x: leading ? 1 : -1)   // the right-hand drape: the left one's mirror image
          .scaleEffect(x: c / rest, anchor: leading ? .leading : .trailing)
          .frame(width: geo.size.width, height: geo.size.height, alignment: leading ? .leading : .trailing)
      }
    }
  }

  private static let cache = NSCache<NSString, CGImage>()

  /// The cloth of a drape `width` × `height` points (its half, closed), drawn to `drawn` of that.
  static func picture(width: CGFloat, height: CGFloat, drawn p: Double, folds: CGFloat, seed: Double,
                      dark: Bool, scale: CGFloat) -> CGImage? {
    let key = "\(Int(width * 10))x\(Int(height * 10))@\(scale)|\(p)|\(folds)|\(seed)|\(dark)" as NSString
    if let hit = cache.object(forKey: key) { return hit }
    let s = Double(max(1, scale))
    let pw = Int((Double(width) * p * s).rounded(.up)), ph = Int((Double(height) * s).rounded(.up))
    guard pw > 0, ph > 0, pw * ph < 4_000_000 else { return nil }
    let mean = Double(Theme.Size.clothFold * folds)
    let shader = Shader(resX: 2 * Double(width), resY: Double(height), p: p, sc: mean / 66,
                        n: max(2, (Double(width) / mean).rounded()),
                        tintA: dark ? Theme.clothTintDark.0 : Theme.clothTintLight.0,
                        tintB: dark ? Theme.clothTintDark.1 : Theme.clothTintLight.1)
    var px = [UInt8](repeating: 0, count: pw * ph * 4)
    for j in 0..<ph {
      let y = (Double(j) + 0.5) / s
      for i in 0..<pw {
        let c = shader.pane(x: (Double(i) + 0.5) / s, y: y, seed: seed)
        let o = (j * pw + i) * 4
        px[o] = UInt8(max(0, min(255, c.r * c.a * 255)))
        px[o + 1] = UInt8(max(0, min(255, c.g * c.a * 255)))
        px[o + 2] = UInt8(max(0, min(255, c.b * c.a * 255)))
        px[o + 3] = UInt8(max(0, min(255, c.a * 255)))
      }
    }
    guard let provider = CGDataProvider(data: Data(px) as CFData),
          let image = CGImage(width: pw, height: ph, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: pw * 4,
                              space: CGColorSpace(name: CGColorSpace.sRGB)!,
                              bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue),
                              provider: provider, decode: nil, shouldInterpolate: true, intent: .defaultIntent)
    else { return nil }
    cache.setObject(image, forKey: key)
    return image
  }

  /// The film's fragment shader, line for line (still: no sway, no grain over time, no picture
  /// behind: in the menu the glass shows its own tint).
  struct Shader {
    var resX, resY, p, sc, n: Double
    /// How far the creases wander, against the film's: less on a drape short for its folds (a row).
    var wander: Double { min(1, resY / (resX / 2 / n * 14)) }
    var tintA, tintB: (Double, Double, Double)

    private func h1(_ v: Double) -> Double { let s = sin(v * 127.1 + 0.7) * 43758.5453; return s - s.rounded(.down) }
    private func hh(_ x: Double, _ y: Double) -> Double { let s = sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - s.rounded(.down) }
    private func smooth(_ a: Double, _ b: Double, _ x: Double) -> Double {
      let t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
    }
    private var w: Double { 0.5 * p * resX }

    /// The cloth's height at a point: each fold a cosine, its own depth, its crest off centre,
    /// pinched under the hem, its crease wandering more the lower it is.
    func height(_ x: Double, _ y: Double, _ seed: Double) -> Double {
      let w = max(self.w, 1), u = max(0, min(1, x / w)), yy = y / resY
      var s = u * n
      let i0 = s.rounded(.down)
      s += wander * 0.32 * yy * sin(i0 * 1.7 + seed + yy * 4.2) * (0.5 + 0.5 * h1(i0 + seed))
        + wander * 0.12 * yy * sin(yy * 11 + i0 * 2.3 + seed)
      let i = s.rounded(.down)
      var f = s - i
      let a = 0.55 + 0.45 * h1(i + seed * 3.1)
      f = max(0, min(1, f + (h1(i + seed + 5) - 0.5) * 0.35 * (1 - f) * f * 4))
      var g = 0.5 - 0.5 * cos(2 * .pi * f)
      let pinch = 1 - smooth(0, 60 * sc, y)
      g += (pow(g, 0.45) - g) * pinch
      let crease = wander * 0.14 * sin((s * 0.8 + yy * 7 * (h1((s * 0.5).rounded(.down) + seed) - 0.5)) * 2 * .pi) * smooth(0.15, 1, yy)
      let depth = w / n * 0.3 * (1.8 - 0.8 * max(0, min(1, (w / resX) / 0.5)))
      return (a * g + crease * a) * depth
    }

    func pane(x: Double, y: Double, seed: Double) -> (r: Double, g: Double, b: Double, a: Double) {
      let w = self.w
      if x > w { return (0, 0, 0, 0) }
      let e = 1.2
      let dx = (height(x + e, y, seed) - height(x - e, y, seed)) / (2 * e)
      let dy = (height(x, y + e, seed) - height(x, y - e, seed)) / (2 * e)
      let rib = sin(x / (22 * sc) * 2 * .pi)
      var nx = -dx * 1.4 - rib * 0.18, ny = -dy * 1.4, nz = 1.0
      let nl = (nx * nx + ny * ny + nz * nz).squareRoot()
      nx /= nl; ny /= nl; nz /= nl
      let ll = (0.45 * 0.45 + 0.55 * 0.55 + 0.7 * 0.7).squareRoot()
      let lx = -0.45 / ll, ly = -0.55 / ll, lz = 0.7 / ll
      let dif = max(0, min(1, nx * lx + ny * ly + nz * lz))
      // reflect(-L, n).z
      let ndl = -(nx * lx + ny * ly + nz * lz)
      let spec = pow(max(0, min(1, -lz - 2 * ndl * nz)), 26)
      let yy = y / resY
      let tint = (tintA.0 + (tintB.0 - tintA.0) * yy, tintA.1 + (tintB.1 - tintA.1) * yy, tintA.2 + (tintB.2 - tintA.2) * yy)
      // depth: each fold's valley in its own shade, deepest just under the eyelets where the cloth
      // bends hardest; the light comes on as the cloth falls free (as the site's shader)
      let hc = (height(x + e, y, seed) + height(x - e, y, seed)) * 0.5
      let dmax = w / n * 0.3 * (1.8 - 0.8 * max(0, min(1, (w / resX) / 0.5)))
      let hn = max(0, min(1, hc / max(dmax, 1e-3)))
      let zone = 1 - smooth(30 * sc, 150 * sc, y)
      var ao = 0.62 + 0.38 * hn
      ao *= 1 - zone * (1 - (0.5 + 0.5 * hn))
      ao += (1 - ao) * (1 - smooth(34 * sc, 40 * sc, y))   // the hem is flat, and lit
      let fall = 0.88 + 0.18 * smooth(40 * sc, 0.45 * resY, y)
      // a menu's drapes are small and carry words: their light and shade at a fraction of the film's
      let lit = 1 + ((0.56 + 0.58 * dif) * ao * fall - 1) * Theme.Size.clothContrast
      let add = (spec * 0.3 + pow(dif, 5) * 0.14 + rib * 0.025) * Theme.Size.clothContrast
      let edge = 1 - 0.24 * smooth(w - 12 * sc, w, x), grain = (hh(x, y) - 0.5) * 0.05
      var col = ((tint.0 * lit + add) * edge + grain, (tint.1 * lit + add) * edge + grain, (tint.2 * lit + add) * edge + grain)
      let hem = (1 - smooth(34 * sc, 40 * sc, y)) * 0.7
      col = (col.0 + (col.0 * 0.12 + 0.04) * hem, col.1 + (col.1 * 0.12 + 0.04) * hem, col.2 + (col.2 * 0.12 + 0.04) * hem)
      let stitch = 1 - 0.18 * (smooth(36 * sc, 38 * sc, y) - smooth(39 * sc, 41 * sc, y))
      col = (col.0 * stitch, col.1 * stitch, col.2 * stitch)
      var al = 0.95
      let fi = (x / max(w, 1) * n).rounded(.down)
      let ex = (fi + 0.5) / n * w, ey = 17 * sc
      let d = ((x - ex) * (x - ex) + (y - ey) * (y - ey)).squareRoot()
      if d < 9.6 * sc {
        if d < 4.6 * sc { return (0, 0, 0, 0) }
        let r = (d - 4.6 * sc) / (5 * sc), qx = (x - ex) / d, qy = (y - ey) / d
        let k = max(0, min(1, 0.5 + 0.6 * qy + 0.3 * qx)), m = 1 - 0.35 * abs(r - 0.5)
        col = ((0.94 - 0.49 * k) * m, (0.95 - 0.47 * k) * m, (0.97 - 0.41 * k) * m)
        al = 1
      }
      return (col.0, col.1, col.2, al)
    }
  }
}
