// Typography studies for the launch film (#70, owner 2026-12-16: "five or ten typography options on
// still images, the way Apple does it"). The same "two lights" picture (scene 1 of storyboard v2)
// under each option, so only the type changes. Stills only, no video.
// Run in site/: node scripts/film/type-study.mjs <out folder>
import { chromium } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = process.argv[2] ?? "type-study";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const SF = `-apple-system,system-ui,sans-serif`, NY = `ui-serif,"New York",serif`;
const grey = "#86868B"; // Apple's secondary text on black

/** Each option: a caption for the review, CSS, and the words (HTML). */
const options = [
  { id: "A", name: "Apple keynote · SF Pro Display Semibold 80, tracking −2.5%, centred",
    css: `font:600 80px/1.05 ${SF};letter-spacing:-.025em`, html: `The other one stays on.` },
  { id: "B", name: "Apple two-tone · SF Pro Display Semibold 64, second sentence in grey",
    css: `font:600 64px/1.12 ${SF};letter-spacing:-.022em;max-width:1100px`,
    html: `You work on one screen.<br><span style="color:${grey}">The other one stays on all day.</span>` },
  { id: "C", name: "Apple gradient word · SF Pro Display Bold 104, the warm screen's colours on “stays on.”",
    css: `font:700 104px/1.02 ${SF};letter-spacing:-.035em`,
    html: `The other one<br><span style="background:linear-gradient(90deg,#FF9F6E,#F0679A 55%,#B46BD6);-webkit-background-clip:text;color:transparent">stays on.</span>` },
  { id: "D", name: "Eyebrow + headline · warm eyebrow 24 Semibold, SF Pro Display Semibold 76",
    css: `font:600 76px/1.06 ${SF};letter-spacing:-.025em`,
    html: `<div style="font:600 24px/1 ${SF};letter-spacing:.01em;color:#FF9F6E;margin-bottom:22px">The other screen</div>Still on. All day.` },
  { id: "E", name: "Huge statement · SF Pro Display Bold 172, tracking −4%, left, in the dark half",
    css: `font:700 172px/.95 ${SF};letter-spacing:-.04em;text-align:left;left:130px;right:auto;top:330px;transform:none;margin:0`,
    html: `The other one<br>stays on.` },
  { id: "F", name: "Padence-small · SF Pro Text Regular 32, top centre, the picture does the talking",
    css: `font:400 32px/1.3 ${SF};letter-spacing:-.005em;top:96px;margin:0`, html: `The other one stays on.` },
  { id: "G", name: "Apple serif · New York Regular 88, italic accent (Apple's own serif)",
    css: `font:400 88px/1.08 ${NY};letter-spacing:-.015em`, html: `The other one is <em style="color:#FFC2A8">still on.</em>` },
  { id: "H", name: "Our serif · Newsreader 84, italic accent (the site and app's headline face)",
    css: `font:400 84px/1.08 Newsreader,serif;letter-spacing:-.018em`, html: `The other one is <em style="color:#FFC2A8">still on.</em>` },
  { id: "I", name: "Our sans · Manrope Semibold 70, tracking −3%, two-tone",
    css: `font:600 70px/1.1 Manrope,sans-serif;letter-spacing:-.03em;max-width:1150px`,
    html: `You work on one screen.<br><span style="color:${grey}">The other one stays on.</span>` },
  { id: "J", name: "Light and large · SF Pro Display Light 120, wide air (Apple Watch / Vision style)",
    css: `font:300 120px/1.04 ${SF};letter-spacing:-.03em`, html: `Still on.` },
];

const page = (o) => `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face{font-family:'Manrope';font-weight:200 800;src:url(/fonts/Manrope-normal-400-700.woff2) format('woff2')}
  @font-face{font-family:'Newsreader';font-style:normal;src:url(/fonts/Newsreader-normal-400.woff2) format('woff2')}
  @font-face{font-family:'Newsreader';font-style:italic;src:url(/fonts/Newsreader-italic-400.woff2) format('woff2')}
  html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#000;-webkit-font-smoothing:antialiased}
  /* two lights: the MacBook you work on (cool, small, near) and the monitor (warm, big, far) */
  .scr{position:absolute;border:7px solid #0B0B0D;border-radius:9px;background-size:cover;background-position:50% 55%}
  .cool{left:210px;top:690px;width:400px;height:250px;background-image:url(/wallpapers/ranges-1440.avif);filter:blur(1.5px) brightness(.8) saturate(.9);opacity:.85}
  .warm{left:930px;top:120px;width:820px;height:461px;background-image:url(/wallpapers/tatra-1440.avif);filter:blur(5px) brightness(.85) saturate(1.15);opacity:.62}
  .bloom{position:absolute;border-radius:50%;filter:blur(30px)}
  .b1{left:60px;top:560px;width:700px;height:500px;background:radial-gradient(closest-side,rgb(120 150 220 / .16),transparent)}
  .b2{left:700px;top:-120px;width:1280px;height:940px;background:radial-gradient(closest-side,rgb(230 120 140 / .2),transparent)}
  .shade{position:absolute;inset:0;background:radial-gradient(ellipse 55% 30% at 50% 50%,rgb(0 0 0 / .55),transparent)}
  .t{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);margin:0 auto;text-align:center;color:#F5F5F7;${o.css}}
  .cap{position:absolute;left:40px;bottom:30px;font:500 22px/1 ${SF};color:#6E6E73}
  .cap b{color:#F5F5F7;margin-right:12px}
</style></head><body>
  <i class="bloom b1"></i><i class="bloom b2"></i><i class="scr warm"></i><i class="scr cool"></i><i class="shade"></i>
  <div class="t">${o.html}</div>
  <div class="cap"><b>${o.id}</b>${o.name}</div>
</body></html>`;

const TYPES = { ".avif": "image/avif", ".woff2": "font/woff2" };
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
let current = "";
await ctx.route("http://type.local/**", async (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (path === "/") return route.fulfill({ contentType: "text/html", body: current });
  route.fulfill({ body: await readFile(join(ROOT, "public", normalize(path))), contentType: TYPES[extname(path)] ?? "application/octet-stream" });
});
const tab = await ctx.newPage();
for (const o of options) {
  current = page(o);
  await tab.goto("http://type.local/", { waitUntil: "load" });
  await tab.evaluate(() => document.fonts.ready);
  const file = join(OUT, `type-${o.id}.png`);
  await tab.screenshot({ path: file });
  console.log(file);
}
await browser.close();
