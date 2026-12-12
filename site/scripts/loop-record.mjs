// The README's loop, part 1 (owner, #70): records the page's Mac in headless Chrome as a stream of
// frames (CDP screencast) with timed events. Needs the built site served (`npm run build`, then
// `npx astro preview --port 4329`); then run scripts/loop-compose.mjs. Frames go to build/loop/.
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
const dir = new URL("../../build/loop/", import.meta.url).pathname;
rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });

const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
// a macOS-style pointer, since headless draws none
await p.addInitScript(() => addEventListener("DOMContentLoaded", () => {
  const c = document.createElement("div");
  c.innerHTML = `<svg width="22" height="32" viewBox="0 0 22 32"><path d="M2 2 L2 26 L8 20.5 L12.2 30 L16 28.4 L11.8 19 L19.5 19 Z" fill="#000" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  Object.assign(c.style, { position: "fixed", left: "0", top: "0", zIndex: "2147483647", pointerEvents: "none", opacity: "0", transition: "opacity .25s", filter: "drop-shadow(0 1px 2px rgb(0 0 0 / .35))" });
  document.body.append(c);
  addEventListener("mousemove", (e) => { c.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 2}px)`; }, true);
  window.__cursor = (on) => { c.style.opacity = on ? "1" : "0"; };
}));

const s = await p.context().newCDPSession(p);
const frames = []; let n = 0;
s.on("Page.screencastFrame", async (f) => {
  const name = `${String(n++).padStart(5, "0")}.jpg`;
  writeFileSync(dir + name, Buffer.from(f.data, "base64"));
  frames.push([f.metadata.timestamp, name]);
  await s.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
const ev = {}; const mark = (k) => { ev[k] = Date.now() / 1000; };
await s.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 2880, maxHeight: 1800, everyNthFrame: 1 });
mark("start");
await p.goto(process.env.LOOP_URL ?? "http://localhost:4329/", { waitUntil: "commit" });
mark("loaded");
await p.mouse.move(820, 620);
await p.waitForTimeout(2700);
await p.evaluate(() => window.__cursor(true)); mark("cursor");
await p.waitForTimeout(250);
mark("zoomIn");
await p.mouse.move(1102, 18, { steps: 40 });
await p.waitForTimeout(250);
await p.mouse.down(); await p.mouse.up(); mark("menu");
await p.waitForTimeout(1100);
await p.mouse.move(1221, 378, { steps: 35 }); mark("hover");
await p.waitForTimeout(1300);
await p.mouse.down(); await p.mouse.up(); mark("off");
await p.waitForTimeout(250);
mark("zoomOut");
await p.mouse.move(1160, 700, { steps: 25 });
await p.evaluate(() => window.__cursor(false));
await p.waitForTimeout(3600); mark("end");
await s.send("Page.stopScreencast");
await p.waitForTimeout(300);
await b.close();
writeFileSync(dir + "index.json", JSON.stringify({ frames, ev }));
console.log(`frames ${frames.length}, span ${(frames.at(-1)[0] - frames[0][0]).toFixed(1)} s`, Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, +(v - ev.start).toFixed(2)])));
