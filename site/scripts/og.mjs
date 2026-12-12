// The social preview, drawn from scripts/og.html in headless Chrome (a still picture): the page's
// type and wallpaper with the app's menu renders. Run `make renders` at the repo root first, then
// `npm run og` (which also runs as part of `npm run pictures`), look at it, and commit it.
//   docs/img/social-preview.png   GitHub's (uploaded by hand in the repo's Settings)
//   public/og.png                 the page's og:image
import { chromium } from "playwright";
import sharp from "sharp";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
for (const r of ["on-light", "off-dark"]) {
  if (!existsSync(at(`../../build/renders/${r}.png`))) {
    console.error(`og: build/renders/${r}.png not found. Run \`make renders\` at the repo root first.`);
    process.exit(1);
  }
}
const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(at("og.html")).href);
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
const png = await page.screenshot({ type: "png" });
await browser.close();
await sharp(png).png({ compressionLevel: 9 }).toFile(at("../../docs/img/social-preview.png"));
await sharp(png).png({ palette: true, quality: 90 }).toFile(at("../public/og.png"));
console.log("og: docs/img/social-preview.png and public/og.png");
