// The README's pictures (owner, #70, 2026-12-12: "what we have built on the website does not meet at
// all in the README"): no separate drawings any more, each picture is a section of the page itself,
// shot in headless Chrome at 2× with the page's header hidden, so the README always looks like the site.
//   docs/img/readme-mac.webp   "In your menu bar": the giant MacBook with Curtain's menu open
//   docs/img/readme-desk.webp  ⌃⌥C pressed on the desk: every screen but the MacBook behind drapes
// Each is cut to a rounded card with a transparent outside, so it sits well on GitHub's light and dark.
// Shoots the live site by default; set SHOTS_URL for a local build (`npm run build`, then
// `npx astro preview --port 4329`, SHOTS_URL=http://localhost:4329/).
// Run in site/: node scripts/readme-shots.mjs
import { chromium } from "playwright";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const url = process.env.SHOTS_URL ?? "https://curtain.saaquiblabs.com/";
const out = (n) => fileURLToPath(new URL(`../../docs/img/${n}`, import.meta.url));

/** A rounded card, `r` px at the shot's scale, transparent outside it; then WebP at `width`. */
const card = async (png, name, width, r) => {
  const { width: w, height: h } = await sharp(png).metadata();
  const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
  const cut = await sharp(png).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  await sharp(cut).resize(width)
    .webp({ quality: 88, smartSubsample: true }).toFile(out(name));
};

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: "light", reducedMotion: "reduce" });
await page.goto(url, { waitUntil: "load", timeout: 30000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2000);
// Hidden for the README: the page's header; the MacBook's step lines (the README lists the features);
// the desk's web-only prompts (press C, "That was the real one").
await page.addStyleTag({ content: ".hbar, .hb-blur, .lap-steps, .desk .cap, .desk .real { visibility: hidden !important }" });

// The MacBook: its heading and the Mac, without the empty page around them.
const lap = page.locator(".lap-sec").first();
await lap.scrollIntoViewIfNeeded();
await page.waitForTimeout(1500);
const lb = await lap.boundingBox();
const words = await page.locator(".lap-head").first().boundingBox();
const mac = await page.locator(".lap-sec .mba").first().boundingBox();
// The heading, then the Mac pulled up under it (the step lines' space removed), feet and shadow kept.
const head = await page.screenshot({ clip: { x: lb.x + 150, y: words.y - 64, width: lb.width - 300, height: words.height + 64 + 40 } });
const body = await page.screenshot({ clip: { x: lb.x + 150, y: mac.y - 8, width: lb.width - 300, height: mac.height + 96 } });
const [hm, bm] = await Promise.all([sharp(head).metadata(), sharp(body).metadata()]);
const both = await sharp({ create: { width: hm.width, height: hm.height + bm.height, channels: 3, background: "#fff" } })
  .composite([{ input: head, top: 0, left: 0 }, { input: body, top: hm.height, left: 0 }]).png().toBuffer();
await card(both, "readme-mac.webp", 1800, 48);

// The desk, after ⌃⌥C: the page listens for the real keys.
const desk = page.locator(".keys-sec .desk").first();
await desk.scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
await page.keyboard.down("Control"); await page.keyboard.down("Alt");
await page.keyboard.press("KeyC");
await page.keyboard.up("Alt"); await page.keyboard.up("Control");
await page.waitForTimeout(2500);
await page.mouse.move(5, 5);
const box = await desk.boundingBox();
const db = { x: box.x + 1.5, y: box.y + 1.5, width: box.width - 3, height: box.height - 3 }; // inside its light rim
const radius = await desk.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 28);
await card(await page.screenshot({ clip: db }), "readme-desk.webp", 1800, radius * 2);

await browser.close();
console.log("readme-shots: docs/img/readme-mac.webp, docs/img/readme-desk.webp from", url);
