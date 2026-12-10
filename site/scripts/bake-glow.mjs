// Bake the hero's glow (#65): PORTED from saaquiblabs's site/scripts/bake-glow.mjs (our own code),
// whose layers are openship's hero aurora (apps/web/src/styles/landing.css, Apache-2.0, © Oblien).
// Each layer is drawn once here with a CSS blur and saved as a small soft image, so the page moves
// plain images instead of blurring on every frame. Ours: Linen & Dusk's colours (dusk blue at the
// core, afterglow in the wings) and saved at a thirty-second of the 1440 × 900 hero, not a twelfth: a
// blur loses nothing scaled up, and the home page has a 400 KB budget (tests/verify.mjs).
// Run after changing a colour here: node scripts/bake-glow.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const tint = { core: "93 111 166", warm: "232 185 143", soft: "201 164 138" }; // site.css --acc (day), --acc (night), the wall's warm end
const PAD = { x: 0.15, y: 0.25 }; // of the layer's own width / height, each side
const layers = {
  core: { w: 1285, h: 540, blur: 45, bg: `radial-gradient(ellipse 55% 75% at 50% 90%, rgb(${tint.core} / .34) 0%, rgb(${tint.core} / .2) 20%, rgb(${tint.core} / .08) 45%, transparent 70%)` },
  wl: { w: 832, h: 513, blur: 55, bg: `radial-gradient(ellipse 60% 70% at 65% 85%, rgb(${tint.warm} / .38) 0%, rgb(${tint.warm} / .18) 30%, rgb(${tint.warm} / .07) 55%, transparent 72%)` },
  wr: { w: 832, h: 513, blur: 55, bg: `radial-gradient(ellipse 60% 70% at 35% 85%, rgb(${tint.soft} / .34) 0%, rgb(${tint.soft} / .16) 30%, rgb(${tint.core} / .08) 55%, transparent 72%)` },
};

const out = fileURLToPath(new URL("../public/glow/", import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
for (const [name, l] of Object.entries(layers)) {
  const px = Math.round(l.w * PAD.x), py = Math.round(l.h * PAD.y);
  const W = l.w + 2 * px, H = l.h + 2 * py;
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(`<body style="margin:0;background:transparent"><div style="position:absolute;left:${px}px;top:${py}px;width:${l.w}px;height:${l.h}px;background:${l.bg};filter:blur(${l.blur}px)"></div></body>`);
  const png = await page.screenshot({ omitBackground: true });
  await sharp(png).resize(Math.round(W / 32)).webp({ quality: 80, alphaQuality: 85 }).toFile(`${out}${name}.webp`);
  console.log(`bake-glow: ${out}${name}.webp`);
  await page.close();
}
await browser.close();
