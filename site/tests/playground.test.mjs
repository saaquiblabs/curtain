// The Mac playground under ⌃⌥C (#69): the desk's screens follow Curtain's own rules, and the menu
// says what the app's menu says. Ported from Sources/RowButtons.swift, Screens.swift (toggleAll,
// canTurnOff) and Wording.swift; the last test reads Wording.swift so the two can't drift apart.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as P from "../src/playground.mjs";

const at = (desk, id) => desk.find((s) => s.id === id);
const states = (desk) => Object.fromEntries(desk.map((s) => [s.id, s.state]));

test("the desk starts with every screen on, the MacBook in the middle, you on it", () => {
  assert.deepEqual(P.DESK.map((s) => s.id), ["studio", "mac", "lenovo"]);
  assert.ok(P.DESK.every((s) => s.state === "on"));
  assert.equal(P.YOU, "mac");
  assert.equal(at(P.DESK, "mac").builtin, true);
});

test("each row offers the app's buttons: never Disconnect on the MacBook", () => {
  assert.deepEqual(P.buttons({ builtin: true, state: "on" }), ["turnOff"]);
  assert.deepEqual(P.buttons({ builtin: false, state: "on" }), ["disconnect", "turnOff"]);
  assert.deepEqual(P.buttons({ builtin: false, state: "off" }), ["turnOn"]);
  assert.deepEqual(P.buttons({ builtin: true, state: "off" }), ["turnOn"]);
  assert.deepEqual(P.buttons({ builtin: false, state: "gone" }), ["reconnect"]);
});

test("Turn off, Disconnect, Turn on and Reconnect change only their screen", () => {
  let d = P.act(P.DESK, "lenovo", "turnOff");
  assert.deepEqual(states(d), { studio: "on", mac: "on", lenovo: "off" });
  d = P.act(d, "studio", "disconnect");
  assert.deepEqual(states(d), { studio: "gone", mac: "on", lenovo: "off" });
  d = P.act(d, "lenovo", "turnOn");
  d = P.act(d, "studio", "reconnect");
  assert.deepEqual(states(d), { studio: "on", mac: "on", lenovo: "on" });
  assert.equal(states(P.DESK).lenovo, "on", "the desk it was given is left as it was");
});

test("a turned-off monitor can't be disconnected from its row: it offers Turn on first", () => {
  const d = P.act(P.DESK, "lenovo", "turnOff");
  assert.equal(P.act(d, "lenovo", "disconnect"), d);
});

test("never every screen dark: the last screen on can't be turned off or disconnected", () => {
  let d = P.act(P.act(P.DESK, "studio", "disconnect"), "lenovo", "turnOff");
  assert.equal(P.canTurnOff(d, "mac"), false);
  assert.equal(P.act(d, "mac", "turnOff"), d);
  d = P.act(P.act(P.DESK, "studio", "turnOff"), "mac", "turnOff");
  assert.equal(P.canTurnOff(d, "lenovo"), false);
  assert.equal(P.act(d, "lenovo", "disconnect"), d);
  assert.equal(P.canTurnOff(P.DESK, "mac"), true);
});

test("the MacBook is never disconnected, even if asked", () => {
  assert.equal(P.act(P.DESK, "mac", "disconnect"), P.DESK);
});

test("⌃⌥C: every screen but yours goes off; again, every screen comes back, disconnected ones too", () => {
  let d = P.toggleAll(P.DESK, "mac");
  assert.deepEqual(states(d), { studio: "off", mac: "on", lenovo: "off" });
  d = P.toggleAll(d, "mac");
  assert.deepEqual(states(d), { studio: "on", mac: "on", lenovo: "on" });
  d = P.toggleAll(P.act(P.DESK, "studio", "disconnect"), "mac");
  assert.deepEqual(states(d), { studio: "on", mac: "on", lenovo: "on" });
});

test("Quit puts every screen back on", () => {
  const d = P.quit(P.toggleAll(P.act(P.DESK, "studio", "disconnect"), "mac"));
  assert.ok(d.every((s) => s.state === "on"));
});

test("brightness is kept between the screen's floor and 100%", () => {
  assert.equal(at(P.setBrightness(P.DESK, "lenovo", 0.3), "lenovo").brightness, 0.3);
  assert.equal(at(P.setBrightness(P.DESK, "lenovo", 2), "lenovo").brightness, 1);
  assert.equal(at(P.setBrightness(P.DESK, "lenovo", -1), "lenovo").brightness, P.MIN);
});

test("a disconnected monitor's windows move to a screen that's on, and come home on Reconnect", () => {
  assert.deepEqual(P.windows(P.DESK), { studio: ["studio"], mac: ["mac"], lenovo: ["lenovo"] });
  const d = P.act(P.DESK, "lenovo", "disconnect");
  assert.deepEqual(P.windows(d), { studio: ["studio", "lenovo"], mac: ["mac"], lenovo: [] }, "to the first screen that's on, as the line says");
  assert.deepEqual(P.windows(P.act(P.act(P.DESK, "studio", "turnOff"), "lenovo", "disconnect")), { studio: ["studio"], mac: ["mac", "lenovo"], lenovo: [] });
  assert.deepEqual(P.windows(P.act(P.DESK, "lenovo", "turnOff")), P.windows(P.DESK), "Turn off leaves them where they are");
});

test("the menu's words, as the app says them", () => {
  assert.equal(P.summary(P.DESK), "3 screens on");
  assert.equal(P.summary(P.toggleAll(P.DESK, "mac")), "2 of 3 off");
  assert.equal(P.iconLabel(P.DESK), "Curtain, 3 screens on");
  assert.equal(P.iconLabel(P.toggleAll(P.DESK, "mac")), "Curtain, 2 of 3 screens off");
  assert.equal(P.line(P.DESK, "lenovo", "turnOff"), "Turns L27h-4A black at once. Its windows stay on it.");
  assert.equal(P.line(P.DESK, "lenovo", "disconnect"), "Disconnects L27h-4A; windows move to Studio monitor, screens blink.");
  const lone = P.act(P.act(P.DESK, "studio", "turnOff"), "mac", "turnOff");
  assert.equal(P.line(lone, "lenovo", "turnOff"), "L27h-4A is the only screen on, so it stays on.");
  assert.equal(P.line(lone, "lenovo", "disconnect"), "L27h-4A is the only screen on, so it stays connected.");
  assert.equal(P.line(P.DESK, "mac", "turnOn"), "Turns MacBook back on, its windows as they were.");
  assert.equal(P.line(P.DESK, "studio", "reconnect"), "Reconnects Studio monitor. Every screen blinks for a moment.");
  assert.equal(P.brightnessLine("MacBook", 0.724), "Sets MacBook to 72%.");
  assert.equal(P.offLine(P.act(P.DESK, "lenovo", "turnOff"), "lenovo"), "Off. Its windows are still there, hidden.");
  assert.equal(P.offLine(P.act(P.DESK, "lenovo", "disconnect"), "lenovo"), "Disconnected. Its windows moved to Studio monitor.");
  assert.equal(P.QUIT_LINE, "Quits Curtain; every screen comes back on.");
  assert.equal(P.mapLabel(P.act(P.DESK, "lenovo", "disconnect")), "Studio monitor on, MacBook on, L27h-4A disconnected");
});

test("every line the playground shows is one the app's Wording.swift writes", () => {
  const swift = readFileSync(new URL("../../Sources/Wording.swift", import.meta.url), "utf8");
  // Each string literal there, its \(…) parts as wildcards.
  const literals = [...swift.matchAll(/"((?:[^"\\]|\\\([^)]*\)|\\.)*)"/g)].map((m) => m[1])
    .filter((s) => s.length > 8)
    .map((s) => new RegExp("^" + s.split(/\\\([^)]*\)/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+") + "$"));
  const lone = P.act(P.act(P.DESK, "studio", "turnOff"), "mac", "turnOff");
  const shown = [
    P.bannerLine(["L27h-4A"]), P.bannerLine(["a", "b"]),
    ...["turnOff", "disconnect", "turnOn", "reconnect"].flatMap((k) => [P.line(P.DESK, "lenovo", k), P.line(lone, "lenovo", k)]),
    P.brightnessLine("L27h-4A", 0.5), P.QUIT_LINE,
    P.offLine(P.act(P.DESK, "lenovo", "turnOff"), "lenovo"), P.offLine(P.act(P.DESK, "lenovo", "disconnect"), "lenovo"),
  ];
  for (const s of shown) assert.ok(literals.some((re) => re.test(s)), `not in Wording.swift: ${s}`);
});

test("the Turn back on banner names what's off, and its button brings those screens back", () => {
  assert.equal(P.bannerLine(["L27h-4A"]), "L27h-4A is off");
  assert.equal(P.bannerLine(["Studio monitor", "L27h-4A"]), "2 screens are off");
  const d = P.toggleAll(P.DESK, "mac");
  assert.deepEqual(P.offNames(d), ["Studio monitor", "L27h-4A"]);
  const back = P.turnOn(d, ["studio"]);
  assert.deepEqual(states(back), { studio: "on", mac: "on", lenovo: "off" }, "only the screens it names");
  assert.deepEqual(states(P.turnOn(P.act(P.DESK, "lenovo", "disconnect"), ["lenovo"])), states(P.act(P.DESK, "lenovo", "disconnect")), "only turned-off screens");
});

// The desk map's layout and previews, ported with the app's own cases (Tests/desk-layout,
// Tests/tile-preview), so the page's map sits as the app's does.
const near = (a, b) => Math.abs(a - b) < 0.01;
const nearR = (a, b) => near(a.x, b.x) && near(a.y, b.y) && near(a.w, b.w) && near(a.h, b.h);

test("tiles: the owner's desk, the Lenovo at 90 pt, the MacBook beside it, lower, 6 pt apart", () => {
  const lenovo = { x: 0, y: 0, w: 2560, h: 1440 }, mac = { x: 2560, y: 198, w: 1710, h: 1112 };
  const t = P.tiles([mac, lenovo], 340, 90, 6), s = 90 / 1440;
  assert.ok(nearR(t[1], { x: 0, y: 0, w: 160, h: 90 }), JSON.stringify(t[1]));
  assert.ok(nearR(t[0], { x: 166, y: 198 * s, w: 1710 * s, h: 1112 * s }), JSON.stringify(t[0]));
});

test("tiles: three wide monitors shrink to the panel's width, gaps stay 6 pt, shapes kept", () => {
  const t = P.tiles([0, 1, 2].map((i) => ({ x: i * 2560, y: 0, w: 2560, h: 1440 })), 340, 90, 6);
  assert.ok(near(t[2].x + t[2].w, 340));
  assert.ok(near(t[1].x - (t[0].x + t[0].w), 6));
  assert.ok(t[0].h < 90 && near(t[0].w / t[0].h, 2560 / 1440));
});

test("tiles: a screen above another sits above it, 6 pt apart, the pair 90 pt high", () => {
  const t = P.tiles([{ x: 0, y: 0, w: 1440, h: 900 }, { x: 0, y: -900, w: 1440, h: 900 }], 340, 90, 6);
  assert.ok(near(t[1].y, 0) && near(t[0].y, 48) && near(t[0].h, 42), JSON.stringify(t));
});

test("every screen on the page's desk has bounds, and the map fits the panel", () => {
  const t = P.tiles(P.DESK.map((s) => s.bounds), 340, 90, 6);
  assert.ok(t.every((r) => r.w > 0 && r.x + r.w <= 340.01 && r.y + r.h <= 90.01));
});

test("look: a preview goes halfway, only on its own tile; Quit reaches every tile", () => {
  assert.deepEqual(P.look({ state: "on", brightness: 0.6 }, { kind: "turnOff", aimed: true }), { closed: 0.5, shown: 1, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "on", brightness: 0.6 }, { kind: "turnOff", aimed: false }), { closed: 0, shown: 1, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "off", brightness: 0.6 }, { kind: "turnOn", aimed: true }), { closed: 0.5, shown: 1, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "on", brightness: 0.6 }, { kind: "disconnect", aimed: true }), { closed: 0, shown: 0.5, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "gone", brightness: 0.6 }, { kind: "reconnect", aimed: true }), { closed: 0, shown: 0.5, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "on", brightness: 0.6 }, { kind: "brightness", value: 0.2, aimed: true }), { closed: 0, shown: 1, brightness: 0.2 });
  assert.deepEqual(P.look({ state: "off", brightness: 0.6 }, { kind: "quit", aimed: false }), { closed: 0.5, shown: 1, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "gone", brightness: 0.6 }, { kind: "quit", aimed: false }), { closed: 0, shown: 0.5, brightness: 0.6 });
  assert.deepEqual(P.look({ state: "off", brightness: 0.6 }, null), { closed: 1, shown: 1, brightness: 0.6 });
});

// Owner, #70 round 6: the desk draws the L27h-4A standing on end, so the map does too.
test("the L27h-4A stands in portrait, to the MacBook's right", () => {
  const l = at(P.DESK, "lenovo").bounds, m = at(P.DESK, "mac").bounds;
  assert.ok(l.h > l.w, "taller than wide");
  assert.equal(l.x, m.x + m.w, "its left edge meets the MacBook's right");
});
