// The page's pictures, from the app's own renders: run `make renders` at the repo root first (it
// needs the Mac and Swift), then `npm run pictures`, look at public/shots, and commit them. The
// Openship build has no Swift, so the copies are committed; this is how they are refreshed.
//   public/menu/<name>-<light|dark>.webp   the menu (372 pt wide) at 2×, and -640 copies,
//                                          under the renders' own names (src/components/Laptop.astro's steps)
//   public/og.png                          the social preview (docs/img/social-preview.png)
//   public/icon-32.png, icon-64.webp (the header's, sharp at 2×), icon-168.webp (the desktop's), apple-touch-icon.png  from docs/img/curtain-256.png
import sharp from "sharp";
import { existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const renders = at("../../build/renders/"), shots = at("../public/menu/"), pub = at("../public/");

/** The renders the page shows: the three pictures under "In your menu bar" (#70). */
const pictures = Object.fromEntries(["off", "preview-turn-off", "disconnected"].map((n) => [n, n]));

mkdirSync(shots, { recursive: true });
for (const [from, to] of Object.entries(pictures)) {
  for (const look of ["light", "dark"]) {
    const src = `${renders}${from}-${look}.png`;
    if (!existsSync(src)) {
      console.error(`pictures: ${src} not found. Run \`make renders\` at the repo root first.`);
      process.exit(1);
    }
    await sharp(src).webp({ quality: 82, alphaQuality: 90 }).toFile(`${shots}${to}-${look}.webp`);
  }
}
// Each also 640 px wide (Laptop.astro's srcset): shown at most 320 px wide, so this is the copy a
// 2× screen takes; half the bytes, still sharp, and the page stays under its 400 KB budget.
for (const name of Object.values(pictures)) for (const look of ["light", "dark"]) {
  await sharp(`${renders}${name}-${look}.png`).resize(640).webp({ quality: 62, alphaQuality: 80 }).toFile(`${shots}${name}-${look}-640.webp`);
}
await sharp(at("../../docs/img/social-preview.png")).png({ palette: true, quality: 90 }).toFile(`${pub}og.png`);
await sharp(at("../../docs/img/curtain-256.png")).resize(32).png().toFile(`${pub}icon-32.png`);
// The header's icon as WebP (#65): 1.7 KB, not the PNG's 4.6 KB, which bought the hero's glow room under the 400 KB budget.
await sharp(at("../../docs/img/curtain-256.png")).resize(64).webp({ quality: 90, alphaQuality: 90 }).toFile(`${pub}icon-64.webp`);
// The Mac desktop's Curtain window and Dock (#69): up to 84 px, sharp at 2×.
await sharp(at("../../docs/img/curtain-256.png")).resize(168).webp({ quality: 86, alphaQuality: 90 }).toFile(`${pub}icon-168.webp`);
await sharp(at("../../docs/img/curtain-256.png")).resize(180).png().toFile(`${pub}apple-touch-icon.png`);
console.log(`pictures: ${Object.keys(pictures).length * 2} shots, og.png and icons → public/`);
