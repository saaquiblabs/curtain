// Records the r/macapps film (#70) from the page itself, frame by frame: the page draws any moment
// on request (window.__seek(t), every frame a pure function of t) and each frame is photographed.
// Slow frames cost time, never smoothness. Silent unless the page lists sound cues (window.__CUES).
//
// No server: the browser is answered from here, the site's public files at /, the real menu's
// pictures (`make renders`, build/renders) at /renders/, Inter at /film-fonts/, and the page's device
// drawings filled in from src/devices.ts. Run in site/:
//   node scripts/film/record.mjs --stills 1,6.5,10   still frames at those seconds (PNG, no video)
//   node scripts/film/record.mjs --draft             854×480 at 30 fps, quick, to check the cut (FPS=60 for the final smoothness)
//   FROM=35 UNTIL=50 … --draft                       only 35–50 s: a batch, with the last seconds of the one before it
//   node scripts/film/record.mjs                     1920×1080 at 60 fps
//   UNTIL=10 (with either): only the film's first 10 seconds, to judge one passage
// Writes to OUT (default: the system's temp folder), and never into the repo.
import { chromium } from "playwright";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { macbookSVG, macLidSVG, macBaseSVG, lenovoStandSVG, macScreenBox } from "../../src/devices.ts";
import { execFileSync } from "node:child_process";
import { mix } from "./sounds.mjs";

const draft = process.argv.includes("--draft");
const SITE = "http://film.local";
const stillsAt = process.argv.includes("--stills") ? process.argv[process.argv.indexOf("--stills") + 1].split(",").map(Number) : null;
const ROOT = fileURLToPath(new URL("../../", import.meta.url)); // site/
const OUT = process.env.OUT ?? join(tmpdir(), "curtain-film");
const [W, H, FPS0] = draft ? [854, 480, 30] : [1920, 1080, 60];
const FPS = Number(process.env.FPS ?? FPS0);   // FPS=60 with --draft: small, but as smooth as the final
const name = draft ? "curtain-film-draft.mp4" : "curtain-film-1080p.mp4";
const frames = join(OUT, "frames");
const TYPES = { ".png": "image/png", ".avif": "image/avif", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
await rm(frames, { recursive: true, force: true });
await mkdir(frames, { recursive: true });



const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: "light" });
// The monitor's foot stands 135 units below its face (the page's stand, src/devices.ts).
// <!--MACBOOK:id--> and <!--STAND:id:drop--> become the page's own drawings (src/devices.ts).
const html = (await readFile(new URL("./launch.html", import.meta.url), "utf8"))
  .replace(/<!--MACBOOK:([\w-]+)-->/g, (_, id) => macbookSVG(id))
  .replace(/<!--LID:([\w-]+)-->/g, (_, id) => macLidSVG(id))
  .replace(/<!--BASE:([\w-]+)-->/g, (_, id) => macBaseSVG(id))
  .replace(/<!--STAND:([\w-]+):(\d+)-->/g, (_, id, drop) => lenovoStandSVG(id, +drop))
  .replaceAll("/*SCREENBOX*/", Object.entries(macScreenBox).map(([k, v]) => `${k}:${v}`).join(";"));
await context.route(`${SITE}/**`, async (route) => {
  const path = decodeURIComponent(new URL(route.request().url()).pathname);
  if (path === "/__film/") return route.fulfill({ contentType: "text/html", body: html });
  const file = path.startsWith("/renders/") ? join(ROOT, "../build", normalize(path))
    : path.startsWith("/film-fonts/") ? join(ROOT, "scripts/film/fonts", normalize(path.slice(12)))
    : join(ROOT, "public", normalize(path));
  try { route.fulfill({ body: await readFile(file), contentType: TYPES[extname(file)] ?? "application/octet-stream" }); }
  catch { console.log(`missing: ${path}`); route.fulfill({ status: 404, body: "" }); }
});
const page = await context.newPage();
page.on("pageerror", (e) => console.log("page error:", e.message));
page.on("console", (m) => m.type() === "error" && console.log("console:", m.text()));
const cdp = await context.newCDPSession(page);
await page.goto(`${SITE}/__film/`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => window.__ready);   // pictures decoded, WebGL textures loaded
if (stillsAt) {
  await mkdir(OUT, { recursive: true });
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  for (const t of stillsAt) {
    await page.evaluate((t) => window.__seek(t), t);
    const file = join(OUT, `still-${t.toFixed(2)}.png`);
    if (process.env.PROBE) console.log(await page.evaluate(process.env.PROBE));
    await page.screenshot({ path: file });
    console.log(file);
  }
  await browser.close();
  process.exit(0);
}
// Every frame drawn on purpose: the page is put at each moment (window.__seek) and photographed, so
// a heavy frame (WebGL drapes, the LED glow, on the CPU) can never make the film stutter or drop.
const end = Math.min(await page.evaluate(() => window.__END), Number(process.env.UNTIL ?? Infinity));   // UNTIL=10: only the first 10 s
// FROM=35: start there (one batch: the last seconds of the one before it, then the new part; owner, 2026-12-17)
const from = Math.max(0, Math.min(Number(process.env.FROM ?? 0), end));
await page.evaluate((t) => window.__seek(t), from);
const t0 = Date.now(), total = Math.ceil((end - from) * FPS);
for (let i = 0; i < total; i++) {
  await page.evaluate((t) => new Promise((ok) => { window.__seek(t); requestAnimationFrame(() => ok()); }), from + i / FPS);
  const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: draft ? 88 : 96, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: W / 1920 } });
  await writeFile(join(frames, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(data, "base64"));
  if (i % (FPS * 5) === 0) console.log(`${(from + i / FPS).toFixed(0)} s of ${end.toFixed(0)}`);
}
const cues = (await page.evaluate(() => window.__CUES ?? [])).filter((c) => c.t >= from).map((c) => ({ ...c, t: c.t - from }));
await browser.close();
console.log(`film ${from.toFixed(1)}–${end.toFixed(1)} s · ${total} frames at ${FPS} fps · took ${((Date.now() - t0) / 1000).toFixed(0)} s`);

// Silent when the page calls no cues (owner, 2026-12-17: sound gets added later, by hand).
const wav = join(OUT, "sound.wav");
if (cues.length) await writeFile(wav, mix(cues, end - from));
const mp4 = join(OUT, name);
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(frames, "f%05d.jpg"), ...(cues.length ? ["-i", wav] : []), "-vf", `scale=${W}:${H}:flags=lanczos`,
  "-c:v", "libx264", "-preset", draft ? "veryfast" : "slow", "-crf", draft ? "23" : "16", "-pix_fmt", "yuv420p",
  ...(cues.length ? ["-c:a", "aac", "-b:a", "192k", "-shortest"] : ["-an"]), "-movflags", "+faststart", mp4], { stdio: "inherit" });
await writeFile(join(OUT, "cues.json"), JSON.stringify(cues, null, 1));
console.log(mp4);
