// The Mac desktop's wallpapers (#69): the owner's 17 picks (src/wallpapers.mjs lists them), nine
// photographs from Unsplash (Unsplash License) and eight public-domain paintings and prints from
// Wikimedia Commons; credited in NOTICE and on the desktop (View › About This Wallpaper). Fetched
// once into .cache, then encoded as AVIF at three widths, so a phone loads ~30 KB and a big screen
// the 2560 one; the first is the only one loaded with the page. Prints how light each top strip is,
// to choose the menu bar's ink (white text on dark, black on light).
//
//   node scripts/wallpapers.mjs        (from site/; needs the network)
import sharp from "sharp";
import { mkdir, writeFile, readFile, access, stat } from "node:fs/promises";
import { WALLPAPERS, WIDTHS } from "../src/wallpapers.mjs";

const at = (p) => new URL(p, import.meta.url).pathname;
const cache = at("../.cache/wallpapers/"), out = at("../public/wallpapers/");
await mkdir(cache, { recursive: true });
await mkdir(out, { recursive: true });
// Wikimedia asks scripted downloads to say what they are.
const UA = { "User-Agent": "CurtainSiteBuild/1.0 (wallpaper fetch, https://github.com/saaquiblabs/curtain)" };

const source = (w) => w.from.unsplash
  ? `https://images.unsplash.com/${w.from.unsplash}?fm=jpg&q=90&w=3200`
  : `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(w.from.commons)}?width=3200`;

for (const w of WALLPAPERS) {
  const src = `${cache}${w.id}.jpg`;
  try { await access(src); } catch {
    const r = await fetch(source(w), { headers: UA, redirect: "follow" });
    if (!r.ok) throw new Error(`${w.id}: ${r.status}`);
    await writeFile(src, Buffer.from(await r.arrayBuffer()));
  }
  const buf = await readFile(src);
  const { width: W, height: H } = await sharp(buf).metadata();
  const top = await sharp(buf).extract({ left: 0, top: 0, width: W, height: Math.max(1, Math.round(H * 0.05)) }).greyscale().stats();
  const sizes = [];
  for (const width of WIDTHS) {
    const file = `${out}${w.id}-${width}.avif`;
    // paintings are all brushwork, which costs bytes: a little lower quality than photos at the
    // laptop and big sizes (the first wallpaper is a painting and loads with the page)
    const q = w.from.commons ? (width > 1500 ? 38 : width > 1000 ? 44 : 55) : (width > 1500 ? 50 : 55);
    await sharp(buf).resize(width).avif({ quality: q, effort: 7 }).toFile(file);
    sizes.push(((await stat(file)).size / 1000).toFixed(0));
  }
  console.log(`${w.id.padEnd(14)} top strip ${top.channels[0].mean.toFixed(0).padStart(3)}/255 (ink now ${w.ink})  KB ${sizes.join(" / ")}`);
}
