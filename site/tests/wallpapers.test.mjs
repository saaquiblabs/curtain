// The desktop's wallpapers (src/wallpapers.mjs): every picture is encoded at every width, credited
// (here and in NOTICE), and the shuffle never shows the same one twice running.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { WALLPAPERS, WIDTHS, after, srcset } from "../src/wallpapers.mjs";

const at = (p) => new URL(p, import.meta.url).pathname;

test("every wallpaper is encoded at every width", () => {
  for (const w of WALLPAPERS) for (const width of WIDTHS) assert.ok(existsSync(at(`../public/wallpapers/${w.id}-${width}.avif`)), `${w.id}-${width}`);
});

test("every wallpaper names who made it and where it's from, and NOTICE credits it", () => {
  const notice = readFileSync(at("../../NOTICE"), "utf8");
  for (const w of WALLPAPERS) {
    if (w.from.unsplash) assert.match(w.page, /^https:\/\/unsplash\.com\/(photos\/|license$)/, `${w.id}: its Unsplash page, or the licence until it's known`);
    else assert.match(w.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${w.id}: its Commons page`);
    assert.ok(w.by && notice.includes(w.by) && notice.includes(w.name), `${w.id} credited in NOTICE`);
    assert.ok(["light", "dark"].includes(w.ink));
  }
});

test("the shuffle always moves to another wallpaper", () => {
  const ids = WALLPAPERS.map((w) => w.id);
  for (const id of ids) for (const r of [0, 0.3, 0.5, 0.99]) {
    const next = after(id, () => r);
    assert.notEqual(next, id); assert.ok(ids.includes(next));
  }
});

test("srcset lists every width", () => {
  assert.equal(srcset("tatra"), WIDTHS.map((w) => `/wallpapers/tatra-${w}.avif ${w}w`).join(", "));
});

// Owner, #70 round 6: the red-lit peak greets every visitor; Blue Ranges and the paintings are for
// the smaller screens and the desk.
test("the desktop opens on the red-lit peak (Alpenglow)", () => {
  assert.equal(WALLPAPERS[0].id, "alpenglow");
});
