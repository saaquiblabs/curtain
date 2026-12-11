// Squeezes the SF Symbols that scripts/sf-symbols.swift exported (public/sf/*.png) into WebP masks:
// only their alpha matters, so a lossy alpha at high quality is a fraction of the PNG. Then removes
// the PNGs. `npm run sf` runs both.
import sharp from "sharp";
import { readdir, unlink } from "node:fs/promises";

const dir = new URL("../public/sf/", import.meta.url);
for (const f of (await readdir(dir)).filter((f) => f.endsWith(".png"))) {
  const src = new URL(f, dir).pathname, to = src.replace(/\.png$/, ".webp");
  const info = await sharp(src).webp({ quality: 90, alphaQuality: 90, effort: 6 }).toFile(to);
  await unlink(src);
  console.log(f.replace(/\.png$/, ".webp"), info.size, "bytes");
}
