// The genie effect's geometry (src/genie.mjs): where each horizontal slice of a minimising window
// is drawn at a moment of the animation.
import { test } from "node:test";
import assert from "node:assert/strict";
import { frame } from "../src/genie.mjs";

const win = { x: 300, y: 100, w: 600, h: 400 };
const icon = { x: 560, y: 820, w: 57, h: 57 };
const N = 24;
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} vs ${b}`);

test("at the start the slices tile the window exactly", () => {
  const s = frame(0, win, icon, N);
  assert.equal(s.length, N);
  s.forEach((r, i) => {
    near(r.x, win.x, `slice ${i} x`); near(r.w, win.w, `slice ${i} w`);
    near(r.y, win.y + (i * win.h) / N, `slice ${i} y`); near(r.h, win.h / N, `slice ${i} h`);
  });
});

test("at the end every slice is inside the Dock icon", () => {
  for (const r of frame(1, win, icon, N)) {
    assert.ok(r.x >= icon.x - 1e-6 && r.x + r.w <= icon.x + icon.w + 1e-6, "inside across");
    assert.ok(r.y >= icon.y - 1e-6 && r.y + r.h <= icon.y + icon.h + 1e-6, "inside down");
  }
});

test("slices stay joined, top to bottom, all the way", () => {
  for (const p of [0.1, 0.3, 0.5, 0.7, 0.9]) {
    const s = frame(p, win, icon, N);
    for (let i = 1; i < N; i++) near(s[i].y, s[i - 1].y + s[i - 1].h, `p ${p} slice ${i}`);
  }
});

test("mid-way it narrows toward the icon: no slice wider than the one above it", () => {
  for (const p of [0.2, 0.4, 0.6]) {
    const s = frame(p, win, icon, N);
    for (let i = 1; i < N; i++) assert.ok(s[i].w <= s[i - 1].w + 1e-6, `p ${p} slice ${i}`);
    assert.ok(s[N - 1].w < win.w, `p ${p}: the bottom has narrowed`);
  }
});

test("the bottom reaches down to the Dock before the top leaves its place", () => {
  const s = frame(0.3, win, icon, N);
  assert.ok(s[N - 1].y + s[N - 1].h > win.y + win.h + 100, "bottom has travelled");
  assert.ok(s[0].y < win.y + 60, "top has barely moved");
});

test("it's continuous: a small step in time moves nothing far", () => {
  let prev = frame(0, win, icon, N);
  for (let k = 1; k <= 200; k++) {
    const s = frame(k / 200, win, icon, N);
    s.forEach((r, i) => assert.ok(Math.abs(r.y - prev[i].y) < 30 && Math.abs(r.x - prev[i].x) < 30, `step ${k} slice ${i}`));
    prev = s;
  }
});

test("time outside 0…1 is held at the ends", () => {
  assert.deepEqual(frame(-1, win, icon, N), frame(0, win, icon, N));
  assert.deepEqual(frame(2, win, icon, N), frame(1, win, icon, N));
});

test("each slice is the trapezoid between its edges, and neighbours meet exactly", () => {
  for (const p of [0.2, 0.4, 0.6]) {
    const s = frame(p, win, icon, N);
    for (let i = 1; i < N; i++) {
      const [, , l1, r1] = s[i - 1].edges, [l0, r0] = s[i].edges;
      near(l1, l0, `p ${p} slice ${i} left`); near(r1, r0, `p ${p} slice ${i} right`);
    }
  }
  for (const r of frame(0, win, icon, N)) assert.deepEqual(r.edges, [win.x, win.x + win.w, win.x, win.x + win.w]);
});
