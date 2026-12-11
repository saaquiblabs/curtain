// The Mac desktop's wallpapers (#69, owner 2026-12-11: "real, good photographs", licence that
// allows it, inside the page budget). Four photographs from Unsplash, free under the Unsplash
// License (https://unsplash.com/license; credited in NOTICE and on the desktop, View › About This
// Wallpaper). Fetched from Unsplash's image CDN and encoded as AVIF at three widths, so a phone
// loads ~30 KB and a big screen the 2560 one; the first is the only one loaded with the page
// (src/wallpapers.mjs lists them for the page).
//
//   node scripts/wallpapers.mjs        (from site/; needs the network)
import sharp from "sharp";
import { mkdir, writeFile, readFile, access, stat } from "node:fs/promises";
import { WALLPAPERS, WIDTHS } from "../src/wallpapers.mjs";

const at = (p) => new URL(p, import.meta.url).pathname;
const cache = at("../.cache/wallpapers/"), out = at("../public/wallpapers/");
await mkdir(cache, { recursive: true });
await mkdir(out, { recursive: true });

for (const w of WALLPAPERS) {
  const src = `${cache}${w.id}.jpg`;
  try { await access(src); } catch {
    const r = await fetch(`https://images.unsplash.com/${w.cdn}?fm=jpg&q=90&w=3200`);
    if (!r.ok) throw new Error(`${w.id}: ${r.status}`);
    await writeFile(src, Buffer.from(await r.arrayBuffer()));
  }
  const buf = await readFile(src);
  for (const width of WIDTHS) {
    const file = `${out}${w.id}-${width}.avif`;
    await sharp(buf).resize(width).avif({ quality: width > 1500 ? 50 : 55, effort: 7 }).toFile(file);
    const { size } = await stat(file);
    console.log(`${w.id}-${width}.avif  ${(size / 1000).toFixed(1)} KB`);
  }
}
