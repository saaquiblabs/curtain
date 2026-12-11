// The Dock's magnification (src/dock.mjs): how big each slot is with the pointer at a place, and
// where the Dock sits so the icon under the pointer stays under it and nothing leaves the Dock or
// the screen (theboring.name's Dock pushes its Trash out when magnified; ours must never).
import { test } from "node:test";
import assert from "node:assert/strict";
import { magnify } from "../src/dock.mjs";

const tile = 57, max = 76 / 57, gap = 4;
// 15 icons, a separator 13 px wide (hairline and margins), the Trash
const slots = [...Array(15).fill({ w: tile, grow: true }), { w: 13, grow: false }, { w: tile, grow: true }];
const restWidth = slots.reduce((a, s) => a + s.w, 0) + gap * (slots.length - 1);
const screen = { left: 0, right: 1440 };
const restLeft = (screen.right - restWidth) / 2;
const centers = (() => { let x = restLeft; return slots.map((s) => { const c = x + s.w / 2; x += s.w + gap; return c; }); })();
const at = (x, amount = 1, scr = screen) => magnify({ slots, gap, x, amount, max, reach: tile * 2.5, screen: scr, pad: 7 });
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg}: ${a} vs ${b}`);

test("at rest every slot is its own size and the Dock is centred", () => {
  const r = at(centers[5], 0);
  r.widths.forEach((w, i) => near(w, slots[i].w, 1e-9, `slot ${i}`));
  near(r.left, restLeft, 1e-9, "left");
});

test("the icon under the pointer grows to the most; icons far away stay their size", () => {
  const r = at(centers[7]);
  near(r.widths[7], tile * max, 1e-9, "under the pointer");
  near(r.widths[0], tile, 1e-9, "far left");
  near(r.widths[14], tile, 1e-9, "far right");
  assert.ok(r.widths[6] > tile && r.widths[6] < tile * max, "a neighbour grows partway");
  near(r.widths[6], r.widths[8], 1e-9, "neighbours grow alike");
});

test("separators never grow", () => {
  near(at(centers[15]).widths[15], 13, 1e-9, "separator");
});

test("the point under the pointer stays under it as the Dock swells", () => {
  for (const x of [centers[3] - 10, centers[7], centers[7] + 20, centers[12] + 5]) {
    const r = at(x);
    // the same spot inside the same icon, in the swollen Dock
    const i = centers.findIndex((c, k) => Math.abs(x - c) <= slots[k].w / 2);
    const restSlotLeft = centers[i] - slots[i].w / 2, frac = (x - restSlotLeft) / slots[i].w;
    let left = r.left; for (let k = 0; k < i; k++) left += r.widths[k] + gap;
    near(left + frac * r.widths[i], x, 0.5, `pointer at ${x.toFixed(1)}`);
  }
});

test("the Dock never leaves the screen, so the Trash is always in it", () => {
  const narrow = { left: 0, right: restWidth + 60 };
  const nl = (narrow.right - restWidth) / 2;
  for (let x = nl; x <= nl + restWidth; x += 7) {
    const r = magnify({ slots, gap, x, amount: 1, max, reach: tile * 2.5, screen: narrow, pad: 7 });
    assert.ok(r.left - 7 >= narrow.left - 1e-6, `left edge with pointer at ${x}`);
    assert.ok(r.left + r.width + 7 <= narrow.right + 1e-6, `right edge with pointer at ${x}`);
    near(r.width, r.widths.reduce((a, w) => a + w, 0) + gap * (slots.length - 1), 1e-6, "width is its slots");
  }
});

test("halfway in, everything is halfway", () => {
  const full = at(centers[7]), half = at(centers[7], 0.5);
  near(half.widths[7], (tile + full.widths[7]) / 2, 1e-9, "the icon under the pointer");
});
