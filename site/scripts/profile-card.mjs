// The Saaquib Labs GitHub profile's Curtain picture (saaquiblabs/.github, profile/img/curtain-preview.png):
// the social preview as a rounded card with a clear margin, so it sits well on GitHub's light and dark.
// Run in site/ after `npm run pictures`: node scripts/profile-card.mjs [path to the .github checkout]
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const repo = process.argv[2] ?? fileURLToPath(new URL("../../../saaquiblabs-dotgithub/", import.meta.url));
const src = fileURLToPath(new URL("../../docs/img/social-preview.png", import.meta.url));
const [w, h, r, pad] = [1280, 640, 28, 36];
const mask = Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}" ry="${r}"/></svg>`);
const card = await sharp(src).resize(w, h).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
await sharp({ create: { width: w + 2 * pad, height: h + 2 * pad, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: card, left: pad, top: pad }]).png({ compressionLevel: 9 })
  .toFile(`${repo}/profile/img/curtain-preview.png`);
console.log(`profile-card: ${repo}/profile/img/curtain-preview.png`);
