// The README's pictures (owner, #70), as stills at 2×, in headless Chrome:
//   docs/img/readme-mac.webp     the page's desktop with Curtain's menu open, by day, on a MacBook (scripts/readme-mac.html)
//   docs/img/readme-menu.webp    zoomed in: the menu bar and the menu, at night
//   docs/img/readme-states.webp  zoomed out: the menu on, off and dimmed, tilted (scripts/readme-states.html)
// Needs `make renders` at the repo root, and the built site served (`npm run build`, then
// `npx astro preview --port 4329`, or set SHOTS_URL).
import { chromium } from "playwright";
import sharp from "sharp";
import { fileURLToPath, pathToFileURL } from "node:url";
import { mkdirSync } from "node:fs";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const url = process.env.SHOTS_URL ?? "http://localhost:4329/";
const out = (n) => at(`../../docs/img/${n}`);
const save = (png, name, width) => sharp(png).resize(width).webp({ quality: 86, smartSubsample: true }).toFile(out(name));

const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
const shoot = async (dark) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForFunction(() => !document.documentElement.classList.contains("opening"), null, { timeout: 10000 });
  if (dark) { await page.locator(".mb-look").click(); await page.waitForTimeout(1600); }
  await page.locator(".cicon").click();
  await page.waitForTimeout(1200);
  await page.mouse.move(700, 600); // away from the menu, so nothing is pointed at
  await page.waitForTimeout(400);
  return page;
};

const still = async (html, w, h, name, width) => {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await page.goto(pathToFileURL(at(html)).href);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
  await save(await page.screenshot(), name, width);
};

const day = await shoot(false);
mkdirSync(at("../../build/readme/"), { recursive: true });
await day.screenshot({ path: at("../../build/readme/mac-day.png") });
await still("readme-mac.html", 1200, 760, "readme-mac.webp", 2400);
const night = await shoot(true);
// the menu bar's right side and the whole menu
await save(await night.screenshot({ clip: { x: 840, y: 0, width: 600, height: 760 } }), "readme-menu.webp", 1200);

await still("readme-states.html", 1200, 640, "readme-states.webp", 2400);
await browser.close();
console.log("readme-shots: docs/img/readme-mac.webp, readme-menu.webp, readme-states.webp");
