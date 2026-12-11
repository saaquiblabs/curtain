// Squeezes the real icons scripts/app-icons.swift exported (.cache/icons/*.png, 160 px) into AVIF
// for the page (public/dock/), a few KB each. `npm run icons` runs both.
import sharp from "sharp";
import { readdir, mkdir } from "node:fs/promises";

const src = new URL("../.cache/icons/", import.meta.url), out = new URL("../public/dock/", import.meta.url);
await mkdir(out, { recursive: true });
let total = 0;
for (const f of (await readdir(src)).filter((f) => f.endsWith(".png")).sort()) {
  const to = new URL(f.replace(/\.png$/, ".avif"), out).pathname;
  const info = await sharp(new URL(f, src).pathname).avif({ quality: 66, effort: 8 }).toFile(to);
  total += info.size;
  console.log(f.replace(/\.png$/, ".avif"), info.size, "bytes");
}
console.log("total", total, "bytes");
