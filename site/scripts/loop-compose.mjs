// The README's loop, part 2: composes build/loop/'s frames into docs/img/curtain-loop.webp (an animated
// WebP GitHub plays): eased 1.4x zooms on the menu, a crossfade back to the start so it loops.
import sharp from "sharp";
import { readFileSync } from "node:fs";
const dir = new URL("../../build/loop/", import.meta.url).pathname;
const out = process.argv[2] ?? new URL("../../docs/img/curtain-loop.webp", import.meta.url).pathname;
const { frames, ev } = JSON.parse(readFileSync(dir + "index.json", "utf8"));
const FPS = 20, W = 1120, H = 700, SRC_W = 1440, SRC_H = 900;
const t0 = ev.loaded + 0.3, t1 = ev.end - 0.4; // from the first frame with the drapes alone (0.32 s)
const at = (t) => { let f = frames[0]; for (const x of frames) { if (x[0] <= t) f = x; else break; } return f[1]; };
const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
// zoom target in page px: the menu bar's right side and the menu, 1.4×
const Z = { x: 410, y: 0, w: 1030, h: 644 };
const zoomAt = (t) => {
  const zin = ease((t - ev.zoomIn) / 1.0), zout = ease((t - ev.zoomOut) / 1.0);
  const k = zin * (1 - zout);
  return { x: Z.x * k, y: Z.y * k, w: 1440 + (Z.w - 1440) * k, h: 900 + (Z.h - 900) * k };
};
const render = async (t) => {
  const r = zoomAt(t), s = SRC_W / 1440;
  return sharp(dir + at(t)).extract({ left: Math.round(r.x * s), top: Math.round(r.y * s), width: Math.min(SRC_W, Math.round(r.w * s)), height: Math.min(SRC_H, Math.round(r.h * s)) })
    .resize(W, H, { kernel: "lanczos3" }).removeAlpha().raw().toBuffer();
};
const n = Math.round((t1 - t0) * FPS), FADE = Math.round(0.6 * FPS);
const first = await render(t0 + 0.05);
const bufs = [];
for (let i = 0; i < n; i++) {
  let raw = await render(t0 + 0.05 + i / FPS);
  const f = i - (n - FADE); // crossfade the last frames into the first
  if (f > 0) { const a = ease(f / FADE); const m = Buffer.alloc(raw.length); for (let j = 0; j < raw.length; j++) m[j] = raw[j] * (1 - a) + first[j] * a; raw = m; }
  bufs.push(await sharp(raw, { raw: { width: W, height: H, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer());
}
// hold the first frame (closed drapes) a moment, as the loop's rest
const delay = bufs.map((_, i) => (i === 0 ? 600 : 1000 / FPS));
await sharp(bufs, { join: { animated: true } }).webp({ quality: 78, effort: 5, loop: 0, delay, smartSubsample: true }).toFile(out);
const meta = await sharp(out).metadata();
console.log(`${out}: ${meta.pages} frames, ${(readFileSync(out).length / 1048576).toFixed(2)} MB, ${((n - 1) / FPS + 0.6).toFixed(1)} s`);
