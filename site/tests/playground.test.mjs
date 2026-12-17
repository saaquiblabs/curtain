// The Mac playground under ⌃⌥C (#69): the desk's screens follow Curtain's own rules, and the menu
// says what the app's menu says. Ported from Sources/Menu/RowButtons.swift, Sources/Screens/Screens.swift (toggleAll,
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

test("each row offers the app's buttons: Disconnect beside Turn off, the MacBook's too (#46)", () => {
  assert.deepEqual(P.buttons({ builtin: true, state: "on" }), ["disconnect", "turnOff"]);
  assert.deepEqual(P.buttons({ builtin: true, state: "gone" }), ["reconnect"]);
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

test("the MacBook can be disconnected (#46): its windows move to a screen that's on, and its row says how it comes back", () => {
  const d = P.act(P.DESK, "mac", "disconnect");
  assert.equal(at(d, "mac").state, "gone");
  assert.deepEqual(P.windows(d).mac, []);
  assert.equal(P.offLine(d, "mac"), "Disconnected. ⌃⌥C or Reconnect brings it back.");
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
  const swift = readFileSync(new URL("../../Sources/Menu/Wording.swift", import.meta.url), "utf8");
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
    P.offLine(P.act(P.DESK, "mac", "disconnect"), "mac"),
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

// The page's desk map (its own stacked layout, #70 round 8) and its previews, the latter ported
// with the app's own cases (Tests/tile-preview).

test("stack: the page's desk sits left to right as on the real desk, inside the map", () => {
  const t = P.stack(P.DESK);
  const byX = P.DESK.map((s, i) => i).sort((a, b) => P.DESK[a].bounds.x - P.DESK[b].bounds.x);
  for (let k = 1; k < byX.length; k++) assert.ok(t[byX[k]].x > t[byX[k - 1]].x, "ordered as the desk");
  assert.ok(t.every((r) => r.w > 0 && r.x >= 0 && r.x + r.w <= P.MAP_W && r.y >= 0 && r.y + r.h <= P.MAP_H), JSON.stringify(t));
});

test("stack: neighbours overlap by a fifth of the narrower, and the row is centred", () => {
  const desk = [0, 1].map((i) => ({ id: `m${i}`, name: "", builtin: false, brightness: 1, state: "on", bounds: { x: i * 2560, y: 0, w: 2560, h: 1440 } }));
  const [a, b] = P.stack(desk);
  assert.equal(a.x + a.w - b.x, 28);
  assert.ok(Math.abs(a.x - (P.MAP_W - (b.x + b.w))) <= 1, "centred");
});

test("stack: the MacBook stands on its base, the monitors on stands, all on one floor", () => {
  const t = P.stack(P.DESK);
  P.DESK.forEach((s, i) => {
    const bottom = t[i].y + t[i].h;
    if (s.builtin) assert.equal(t[i].stand, 0); else assert.ok(t[i].stand > 0);
    assert.ok(Math.abs(bottom + t[i].stand - P.FLOOR) <= 1 || s.builtin, `${s.name} stands on the floor`);
  });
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

// The Turn back on banner, with Tests/turn-back-on's cases: what it names and when it goes.
test("banner: a second Turn off while it shows names both; one back on isn't named again", () => {
  assert.deepEqual(P.bannerNamed([], ["lenovo"], ["lenovo"]), ["lenovo"]);
  assert.deepEqual(P.bannerNamed(["lenovo"], ["third"], ["lenovo", "third"]), ["lenovo", "third"]);
  assert.deepEqual(P.bannerNamed(["lenovo"], ["third"], ["third"]), ["third"]);
  assert.deepEqual(P.bannerNamed(["lenovo"], ["lenovo"], ["lenovo"]), ["lenovo"]);
});

test("banner: 6 s on its own, or 2 s after the pointer leaves if that's later", () => {
  assert.equal(P.bannerHidesAt(100, null), 106);
  assert.equal(P.bannerHidesAt(100, 110), 112);
  assert.equal(P.bannerHidesAt(100, 101), 106, "the pointer passing over it early doesn't cut the 6 s short");
});

test("banner: its timings are the app's (Sources/Banner/TurnBackOn.swift)", () => {
  const swift = readFileSync(new URL("../../Sources/Banner/TurnBackOn.swift", import.meta.url), "utf8");
  const n = (name) => Number(swift.match(new RegExp(`static let ${name}: TimeInterval = ([\\d.]+)`))[1]);
  assert.deepEqual(P.BANNER, { seconds: n("seconds"), afterPointerLeaves: n("afterPointerLeaves") });
});
