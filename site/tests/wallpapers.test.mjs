// The desktop's wallpapers (src/wallpapers.mjs): every photo is encoded at every width, credited
// (here and in NOTICE), and the cycle goes round.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { WALLPAPERS, WIDTHS, after, srcset } from "../src/wallpapers.mjs";

const at = (p) => new URL(p, import.meta.url).pathname;

test("every wallpaper is encoded at every width", () => {
  for (const w of WALLPAPERS) for (const width of WIDTHS) assert.ok(existsSync(at(`../public/wallpapers/${w.id}-${width}.avif`)), `${w.id}-${width}`);
});

test("every wallpaper names its photographer and Unsplash page, and NOTICE credits it", () => {
  const notice = readFileSync(at("../../NOTICE"), "utf8");
  for (const w of WALLPAPERS) {
    assert.match(w.page, /^https:\/\/unsplash\.com\/photos\//);
    assert.ok(w.by && notice.includes(w.by) && notice.includes(w.page), `${w.id} credited in NOTICE`);
    assert.ok(["light", "dark"].includes(w.ink));
  }
});

test("the cycle goes round", () => {
  const ids = WALLPAPERS.map((w) => w.id);
  ids.forEach((id, i) => assert.equal(after(id), ids[(i + 1) % ids.length]));
});

test("srcset lists every width", () => {
  assert.equal(srcset("tatra"), WIDTHS.map((w) => `/wallpapers/tatra-${w}.avif ${w}w`).join(", "));
});
