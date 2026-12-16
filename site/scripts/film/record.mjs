// Records the r/macapps film (#70) from the page itself, frame-exact.
// The page's clock runs at RATE of real speed: CSS and Web Animations through CDP's
// Animation.setPlaybackRate, and JS time (performance.now, Date.now, requestAnimationFrame, timers)
// through a shim in every frame. Chrome's screencast then sends frames much faster than the film
// needs, each stamped with the wall time it was drawn; each film frame takes the last one drawn
// by its moment. (The README loop was choppy because it captured at full speed and dropped frames.)
// Sound: the cues the page calls (none yet: sound comes after the look is approved), mixed by sounds.mjs (no music: owner, 2026-12-14).
//
// The page is launch.html (scenes 1–3 so far). No server: the browser is answered from here, the
// site's public files at /, the real menu's pictures (`make renders`, build/renders) at /renders/,
// and the page's device drawings filled in from src/devices.ts. Run in site/:
//   node scripts/film/record.mjs --stills 1,6.5,10   still frames at those seconds (PNG, no video)
//   node scripts/film/record.mjs --draft             854×480 at 30 fps, quick, to check the cut
//   node scripts/film/record.mjs                     1920×1080 at 60 fps
// Writes to OUT (default: the system's temp folder), and never into the repo.
import { chromium } from "playwright";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { macbookSVG, lenovoStandSVG, macScreenBox } from "../../src/devices.ts";
import { execFileSync } from "node:child_process";
import { mix } from "./sounds.mjs";

const draft = process.argv.includes("--draft");
const SITE = "http://film.local";
const stillsAt = process.argv.includes("--stills") ? process.argv[process.argv.indexOf("--stills") + 1].split(",").map(Number) : null;
const ROOT = fileURLToPath(new URL("../../", import.meta.url)); // site/
const OUT = process.env.OUT ?? join(tmpdir(), "curtain-film");
const [W, H, FPS, RATE] = draft ? [854, 480, 30, 1 / 4] : [1920, 1080, 60, 1 / 8];
const name = draft ? "curtain-film-draft.mp4" : "curtain-film-1080p.mp4";
const frames = join(OUT, "frames");
const TYPES = { ".png": "image/png", ".avif": "image/avif", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
await rm(frames, { recursive: true, force: true });
await mkdir(frames, { recursive: true });

const shim = `(() => {
  const R = ${RATE}, rp = performance.now.bind(performance), p0 = rp(), rd = Date.now.bind(Date), d0 = rd();
  const now = () => p0 + (rp() - p0) * R;
  performance.now = now;
  Date.now = () => d0 + (rd() - d0) * R;
  window.__realNow = rd;
  const raf = requestAnimationFrame.bind(window), st = setTimeout.bind(window), si = setInterval.bind(window);
  window.requestAnimationFrame = (cb) => raf(() => cb(now()));
  window.setTimeout = (fn, d = 0, ...a) => st(fn, d / R, ...a);
  window.setInterval = (fn, d = 0, ...a) => si(fn, d / R, ...a);
})();`;

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, colorScheme: "light" });
await context.addInitScript(shim);
// The monitor's foot stands 135 units below its face (the page's stand, src/devices.ts).
// <!--MACBOOK:id--> and <!--STAND:id:drop--> become the page's own drawings (src/devices.ts).
const html = (await readFile(new URL("./launch.html", import.meta.url), "utf8"))
  .replace(/<!--MACBOOK:([\w-]+)-->/g, (_, id) => macbookSVG(id))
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
const cdp = await context.newCDPSession(page);
await cdp.send("Animation.enable");
const setRate = () => cdp.send("Animation.setPlaybackRate", { playbackRate: RATE });

let start = 0, end = 0;
const cues = [], shots = [];
let done;
const finished = new Promise((ok) => (done = ok));
await page.exposeBinding("__film", async (_src, msg) => {
  if (msg.type === "start") start = msg.wall;
  else if (msg.type === "cue") cues.push(msg);
  else if (msg.type === "rate") await setRate();
  else if (msg.type === "end") { end = msg.t; done(); }
});
cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
  shots.push({ wall: metadata.timestamp * 1000, data });
  cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
});

await page.goto(`${SITE}/__film/`, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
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
await setRate();
await cdp.send("Page.startScreencast", { format: "jpeg", quality: draft ? 85 : 95, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
const t0 = Date.now();
await page.evaluate(() => window.__go());
await finished;
await cdp.send("Page.stopScreencast");
const wallSecs = (Date.now() - t0) / 1000;
await browser.close();

// Film frames: for each moment, the last frame Chrome drew by then.
const filmT = (s) => ((s.wall - start) * RATE) / 1000;
shots.sort((a, b) => a.wall - b.wall);
const total = Math.ceil(end * FPS);
let j = 0, written = 0;
for (let i = 0; i < total; i++) {
  const t = i / FPS;
  while (j + 1 < shots.length && filmT(shots[j + 1]) <= t) j++;
  await writeFile(join(frames, `f${String(i).padStart(5, "0")}.jpg`), Buffer.from(shots[j].data, "base64"));
  written++;
}
const drawn = shots.filter((s) => filmT(s) >= 0 && filmT(s) <= end).length;
console.log(`film ${end.toFixed(1)} s · ${written} frames at ${FPS} fps · Chrome drew ${drawn} (${(drawn / end).toFixed(0)} per film second) · took ${wallSecs.toFixed(0)} s`);

const wav = join(OUT, "sound.wav");
await writeFile(wav, mix(cues, end));
const mp4 = join(OUT, name);
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-framerate", String(FPS), "-i", join(frames, "f%05d.jpg"), "-i", wav, "-vf", `scale=${W}:${H}:flags=lanczos`,
  "-c:v", "libx264", "-preset", draft ? "veryfast" : "slow", "-crf", draft ? "23" : "16", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", mp4], { stdio: "inherit" });
await writeFile(join(OUT, "cues.json"), JSON.stringify(cues, null, 1));
console.log(mp4);
