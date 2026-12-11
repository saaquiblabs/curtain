// The genie effect (#69, owner 2026-12-11): a minimised window pours into its Dock icon, as
// macOS's does, and pours back out. Written for this page. The window is cut into horizontal
// slices (src/desktop.ts clones it into each); this says where each slice is drawn at a moment.
//
// Two movements that overlap, as on a Mac: first the window's bottom stretches down into the icon
// while its sides curve in toward it (the narrowing follows a smooth S down the screen, from the
// window's width at its top to the icon's at the icon); then the top follows it down, and the
// whole window is poured into the icon.

/** @typedef {{x:number,y:number,w:number,h:number}} Rect */

const clamp = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2); // in and out
const smooth = (t) => t * t * (3 - 2 * t);

/** Where the bottom stretches (0…1) and where the top follows (0…1), at time p. */
export function phases(p) {
  const t = clamp(p);
  return { reach: ease(clamp(t / 0.55)), follow: ease(clamp((t - 0.25) / 0.75)) };
}

/**
 * The slices of a window minimising into a Dock icon, at time p (0: the window, 1: inside the icon).
 * @param {number} p @param {Rect} win @param {Rect} icon @param {number} n slices
 * @returns {(Rect & {edges:[number,number,number,number]})[]} top to bottom, each joined to the
 *   next. x and w are a slice's middle; edges are its left and right at its top, then at its bottom,
 *   so it can be drawn as the trapezoid it is and meet its neighbours exactly (src/desktop.ts).
 */
export function frame(p, win, icon, n) {
  const { reach, follow } = phases(p);
  const top = lerp(win.y, icon.y, follow);
  const bottom = lerp(win.y + win.h, icon.y + icon.h, reach);
  // The S runs from the window's top edge down to the icon's top.
  const span = Math.max(1, icon.y - win.y);
  const sides = (y) => {
    const s = smooth(clamp((y - win.y) / span)) * reach;
    return [lerp(win.x, icon.x, s), lerp(win.x + win.w, icon.x + icon.w, s)];
  };
  const out = [];
  for (let i = 0; i < n; i++) {
    const y0 = lerp(top, bottom, i / n), y1 = lerp(top, bottom, (i + 1) / n);
    const [l0, r0] = sides(y0), [l1, r1] = sides(y1);
    out.push({ x: (l0 + l1) / 2, y: y0, w: (r0 - l0 + r1 - l1) / 2, h: y1 - y0, edges: [l0, r0, l1, r1] });
  }
  return out;
}
