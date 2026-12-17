// The drapes' cloth (#68), drawn the way the launch film draws its drapes (its DRAPE_FRAG shader,
// scripts/film/launch.html on the 70-video-scenes branch) and the app draws them (Sources/Cloth.swift,
// the same rules and the same numbers): folds of uneven width and depth, each lit on its left and
// shaded on its right, the creases leaning a little lower down; pinched tight under a hem of metal
// eyelets and looser below; bunched (narrower, deeper) while a drape is drawn back and spreading as
// it closes, the eyelets keeping their size.
//
// Every drape on the site keeps moving as it did (its CSS: a slide, a width, a scroll timeline);
// this only paints its cloth on a canvas inside it, gathered into the part of it that shows. It
// paints while a drape moves (a scroll, a transition, an animation starts it; it stops a few
// frames after nothing changes) and never while it's off screen. Without a 2D canvas, the CSS
// folds stay.

type Kind = { sel: string; rib: number; scaled?: boolean };

/** Where drapes hang, and their mean fold width when the element sets no --rib. `scaled` drapes
 *  gather by scaleX (the menu's), so their cloth is painted once, closed, and squeezed by the CSS. */
const KINDS: Kind[] = [
  { sel: ".sh-l,.sh-r,.cd", rib: 62 },
  { sel: ".head .hd", rib: 62 },
  { sel: ".mac-desk>.dl,.mac-desk>.dr", rib: 62 },
  { sel: ".pmenu .dl,.pmenu .dr", rib: 0, scaled: true },
  { sel: ".dl,.dr", rib: 0 },
];

/** The app's fold widths (Theme.Size.folds), against their mean. */
const FOLDS = [15, 19, 13, 17, 14, 20, 16].map((w) => w / 16.29);

/** A steady pseudo-random number in 0..1 for n (the film's hash), so the cloth is the same each time. */
const noise = (n: number) => { const s = Math.sin(n * 127.1 + 0.7) * 43758.5453; return s - Math.floor(s); };

interface Fold { x: number; w: number; depth: number; crest: number; lean: number }

function folds(width: number, mean: number, seed: number): Fold[] {
  const out: Fold[] = [];
  for (let x = 0, i = 0; x < width + 1 && i < 400; i++) {
    const n = i + seed * 3.1, w = FOLDS[i % FOLDS.length] * mean * (0.8 + 0.45 * noise(n + 11));
    out.push({ x, w, depth: 0.55 + 0.45 * noise(n), crest: 0.5 + (noise(n + 5) - 0.5) * 0.35, lean: (noise(n + 23) - 0.5) * 0.7 * w });
    x += w;
  }
  return out;
}

/**
 * Paints one drape, hung from x = 0 (its outer edge), `full` px wide when closed, gathered to `c`
 * (0..1) of that, from `at` across the canvas. h: its height. mean: the mean fold width.
 */
function paint(g: CanvasRenderingContext2D, at: number, full: number, h: number, c: number, mean: number, seed: number): number {
  const w = full * Math.max(0.001, c);
  if (w < 0.5 || h < 0.5) return 0;
  const hem = Math.max(mean * 0.56, 3), pinchFoot = Math.min(h, Math.max(hem * 3.5, h * 0.32)), r = hem * 0.26;
  // Folds bunch no tighter than their eyelets, which stop when they touch; past that the rest of
  // the cloth gathers beyond the outer edge, so the cloth is set from its leading edge.
  const k = Math.max(0.001, c, r >= 1.6 ? (3.2 * r) / mean : 0), o = w - full * k;
  const all = folds(full, mean, seed), bunch = 0.85 + 0.55 * (1 - Math.min(c, k));
  let lead = 0;
  g.save();
  g.translate(at, 0);
  g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.translate(o, 0);
  all.forEach((f, i) => {
    const x0 = f.x * k, x1 = (f.x + f.w) * k;
    if (x0 + o > w || x1 + o < -mean) return;
    const l0 = f.lean * k, l1 = (all[i + 1]?.lean ?? 0) * k;
    // the fold: its creases straight under the hem, leaning as they fall
    g.beginPath();
    g.moveTo(x0, 0); g.lineTo(x0, hem);
    g.quadraticCurveTo(x0 + l0 * 0.1, h * 0.6, x0 + l0, h);
    g.lineTo(x1 + l1, h);
    g.quadraticCurveTo(x1 + l1 * 0.1, h * 0.6, x1, hem);
    g.lineTo(x1, 0); g.closePath();
    // lit from the upper left: the valley dark, the left flank catching the light, the crest bright
    const v = Math.min(1, f.depth * bunch), cr = f.crest, mid = (l0 + l1) * 0.25;
    const gr = g.createLinearGradient(x0 + mid, 0, x1 + mid, 0);
    gr.addColorStop(0, `rgb(0 0 0 / ${0.26 * v})`);
    gr.addColorStop(Math.max(0.05, cr - 0.22), `rgb(255 255 255 / ${0.1 * v})`);
    gr.addColorStop(cr, `rgb(255 255 255 / ${0.2 * v})`);
    gr.addColorStop(Math.min(0.95, cr + 0.24), `rgb(0 0 0 / ${0.1 * v})`);
    gr.addColorStop(1, `rgb(0 0 0 / ${0.26 * v})`);
    g.fillStyle = gr; g.fill();
    // tight at the eyelets: each valley runs deep just under the hem and eases out lower down
    // (a soft shadow, long and narrow, hanging from the hem)
    const half = Math.max(1, Math.min(f.w * k, f.w) * 0.34), long = pinchFoot - hem;
    g.save(); g.translate(x0, hem); g.scale(half / long, 1);
    const pg = g.createRadialGradient(0, 0, 0, 0, 0, long);
    pg.addColorStop(0, `rgb(0 0 0 / ${0.32 * v})`); pg.addColorStop(0.45, `rgb(0 0 0 / ${0.14 * v})`); pg.addColorStop(1, "rgb(0 0 0 / 0)");
    g.fillStyle = pg; g.fillRect(-long, 0, 2 * long, long); g.restore();
  });
  // fluted glass: a fine rib every third of a fold, a bright seam on its left (Mac.astro's ribs)
  g.fillStyle = "rgb(255 255 255 / .07)";
  for (let x = 0, step = mean * 0.36; x < full; x += step) if (x * k + o > -2) g.fillRect(x * k, hem, Math.max(0.6, step * k * 0.12), h - hem);
  // the hem along the top, its stitching
  const hg = g.createLinearGradient(0, 0, 0, hem + 6);
  hg.addColorStop(0, "rgb(255 255 255 / .2)"); hg.addColorStop(hem / (hem + 6), "rgb(255 255 255 / .08)"); hg.addColorStop(1, "rgb(0 0 0 / .16)");
  g.fillStyle = hg; g.fillRect(-o, 0, w, hem + 6);
  g.strokeStyle = "rgb(255 255 255 / .42)"; g.lineWidth = Math.max(0.6, hem * 0.03);
  g.setLineDash([hem * 0.14, hem * 0.1]); g.beginPath(); g.moveTo(-o, hem); g.lineTo(w - o, hem); g.stroke(); g.setLineDash([]);
  // an eyelet on each crest, the same size however tight the folds: metal, lit from the upper left
  if (r >= 1.6) for (const f of all) {
    const ex = (f.x + f.w * f.crest) * k, ey = hem * 0.46;
    if (ex + o + r > w) break;
    if (ex + o < -r) continue;
    lead = w - (ex + o);
    g.fillStyle = "rgb(0 0 0 / .28)"; g.beginPath(); g.arc(ex, ey + r * 0.25, r * 1.2, 0, 7); g.fill();
    const rg = g.createLinearGradient(ex - r, ey - r, ex + r, ey + r);
    rg.addColorStop(0, "#F2F4F8"); rg.addColorStop(0.55, "#B4B9C6"); rg.addColorStop(1, "#5A6070");
    g.fillStyle = rg; g.beginPath(); g.arc(ex, ey, r, 0, 7); g.fill();
    g.fillStyle = "rgb(18 20 28 / .62)"; g.beginPath(); g.arc(ex, ey, r * 0.5, 0, 7); g.fill();
  }
  // the leading edge turns away from the light
  g.translate(-o, 0);
  const eg = g.createLinearGradient(w - mean * 0.3, 0, w, 0);
  eg.addColorStop(0, "rgb(0 0 0 / 0)"); eg.addColorStop(1, "rgb(0 0 0 / .22)");
  g.fillStyle = eg; g.fillRect(Math.max(0, w - mean * 0.3), 0, Math.min(w, mean * 0.3), h);
  g.restore();
  return lead;
}

interface Drape { el: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D; left: boolean; mean: number; scaled: boolean; key: string; seen: boolean }

const drapes: Drape[] = [];
const byEl = new WeakMap<Element, Drape>();

function hang(el: HTMLElement, kind: Kind) {
  if (byEl.has(el)) return;
  const cv = document.createElement("canvas");
  const g = cv.getContext("2d");
  if (!g) return;
  cv.className = "cloth"; cv.setAttribute("aria-hidden", "true");
  el.prepend(cv);
  const cls = el.className.toString();
  const left = /(^|\s)(dl|sh-l|cd-l|l)(\s|$)/.test(cls);
  const rib = parseFloat(getComputedStyle(el).getPropertyValue("--rib"));
  const d: Drape = { el, cv, g, left, mean: kind.rib || (rib > 0 ? rib * 1.25 : 22), scaled: !!kind.scaled, key: "", seen: false };
  el.setAttribute("data-cloth", "");
  drapes.push(d); byEl.set(el, d); seen.observe(el);
}

/** Paints a drape if it has moved or been resized since it was last painted. */
function draw(d: Drape): boolean {
  const el = d.el, box = el.parentElement;
  const W = el.offsetWidth, H = el.offsetHeight;
  if (!box || !W || !H) return false;
  // How much of it shows: the part of its box inside its parent's (a slide), against the width
  // it has when closed (a drape that narrows, like the pages' parted ones, is drawn back).
  let at = 0, shown = W;
  const full = Math.max(W, box.clientWidth * 0.505);
  if (!d.scaled) {
    const r = el.getBoundingClientRect(), p = box.getBoundingClientRect(), s = r.width / W || 1;
    const vis = (Math.min(r.right, p.right) - Math.max(r.left, p.left)) / s;
    shown = Math.max(0, Math.min(W, vis));
    at = d.left ? W - shown : 0;
  }
  const c = d.scaled ? 1 : shown / full;
  const dpr = Math.min(devicePixelRatio || 1, W * H > 400_000 ? 1.25 : 2);
  const key = `${W}x${H}@${dpr}|${at.toFixed(1)}|${c.toFixed(4)}`;
  if (key === d.key) return false;
  d.key = key;
  const cw = Math.round(W * dpr), ch = Math.round(H * dpr);
  if (d.cv.width !== cw || d.cv.height !== ch) { d.cv.width = cw; d.cv.height = ch; }
  const g = d.g;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch);
  // the right-hand drape is the left one's mirror image
  if (d.left) g.setTransform(dpr, 0, 0, dpr, 0, 0); else g.setTransform(-dpr, 0, 0, dpr, cw, 0);
  const shownW = d.scaled ? W : full * c;
  const lead = paint(g, d.left ? at + shown - shownW : W - shown, full, H, c, d.mean, d.left ? 1 : 71);
  // the wand hangs from the leading eyelet (its CSS reads --lead)
  if (lead) el.style.setProperty("--lead", `${lead.toFixed(1)}px`);
  return true;
}

// Paint while something moves, for every drape on screen; stop a few still frames later.
const seen = new IntersectionObserver((es) => { for (const e of es) { const d = byEl.get(e.target); if (d) d.seen = e.isIntersecting; } kick(); });
let raf = 0, still = 0;
const frame = () => {
  raf = 0;
  let moved = false;
  for (const d of drapes) if (d.seen && d.el.isConnected) moved = draw(d) || moved;
  still = moved ? 0 : still + 1;
  if (still < 12) raf = requestAnimationFrame(frame);
};
function kick() { still = 0; if (!raf) raf = requestAnimationFrame(frame); }

function scan(root: ParentNode = document) {
  for (const kind of KINDS) root.querySelectorAll<HTMLElement>(kind.sel).forEach((el) => hang(el, kind));
}

export function cloth() {
  if (!document.createElement("canvas").getContext("2d")) return;
  scan();
  for (const t of ["scroll", "resize", "transitionrun", "animationstart", "pointerover", "click", "keydown"]) addEventListener(t, kick, { passive: true, capture: true });
  // drapes added later (the menu, the HUD) get their cloth as they arrive
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) if (n instanceof HTMLElement && !(n instanceof HTMLCanvasElement)) { scan(n.parentNode ?? n); break; }
    kick();
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "data-real", "style"] });
  kick();
}
