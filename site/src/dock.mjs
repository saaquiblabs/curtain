// The Dock's magnification (#69, owner 2026-12-11: "as smooth as a real Mac's", and the Dock grows
// without anything leaving it). Written for this page. Pure geometry: src/desktop.ts asks it every
// frame where the pointer is, and sets the slots' widths and the Dock's place from the answer.
//
// As macOS does it: each icon grows by how near its resting centre is to the pointer (a cosine
// falling to nothing a couple of icons away), so the icons under the pointer don't chase it. The
// Dock then sits so the very spot under the pointer stays under it: it swells outward from the
// pointer, not from its middle. Separators keep their width. If the screen can't take the whole
// swell, the swell is cut down until it can, and the Dock is kept on the screen: nothing, the
// Trash least of all, is ever pushed out.

/**
 * @typedef {{ w: number, grow: boolean }} Slot  a slot's resting width; separators don't grow
 * @param {{ slots: Slot[], gap: number, x: number, amount: number, max: number, reach: number,
 *   screen: { left: number, right: number }, pad: number }} o
 *   x: the pointer; amount: 0 at rest … 1 fully magnified (eases in and out); max: the biggest an
 *   icon gets, as a multiple of its width; reach: how far from the pointer an icon still grows;
 *   pad: the Dock's own padding, which must stay on the screen too.
 * @returns {{ widths: number[], left: number, width: number }} each slot's width, and where the
 *   first slot starts and how wide the slots are together (padding not included)
 */
export function magnify({ slots, gap, x, amount, max, reach, screen, pad }) {
  const gaps = gap * Math.max(0, slots.length - 1);
  const rest = slots.reduce((a, s) => a + s.w, 0) + gaps;
  const restLeft = (screen.left + screen.right - rest) / 2;

  // each slot's resting place
  const lefts = [];
  let at = restLeft;
  for (const s of slots) { lefts.push(at); at += s.w + gap; }

  // how much each would grow
  const grow = slots.map((s, i) => {
    if (!s.grow) return 0;
    const d = Math.abs(x - (lefts[i] + s.w / 2)) / reach;
    return d >= 1 ? 0 : s.w * (max - 1) * Math.cos((d * Math.PI) / 2);
  });
  // cut the swell down to what the screen has room for
  const room = Math.max(0, screen.right - screen.left - 2 * pad - rest);
  const total = grow.reduce((a, g) => a + g, 0) * amount;
  const k = amount * (total > room && total > 0 ? room / total : 1);
  const widths = slots.map((s, i) => s.w + grow[i] * k);
  const width = widths.reduce((a, w) => a + w, 0) + gaps;

  // keep the spot under the pointer where it is: find it in the resting Dock …
  let left = restLeft;
  if (k > 0 && x >= restLeft && x <= restLeft + rest) {
    let i = lefts.findIndex((l, j) => x < l + slots[j].w + gap);
    if (i < 0) i = slots.length - 1;
    const inside = Math.min(x - lefts[i], slots[i].w); // a pointer in the gap after a slot stays at its edge
    let swollen = 0;
    for (let j = 0; j < i; j++) swollen += widths[j] + gap;
    swollen += (inside / slots[i].w) * widths[i] + Math.max(0, x - lefts[i] - slots[i].w);
    left = x - swollen;
  } else left = (screen.left + screen.right - width) / 2;
  // … and keep the whole Dock on the screen
  left = Math.max(screen.left + pad, Math.min(screen.right - pad - width, left));
  return { widths, left, width };
}
