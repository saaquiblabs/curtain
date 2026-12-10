// The try-it desk under ⌃⌥C (#63): which key presses play it. With Curtain installed, ⌃⌥C never
// reaches the page (Curtain takes it system-wide), so a page-only key, C, plays it too.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keyFor } from "../src/demo.mjs";

const key = (code, mods = {}, target = { tagName: "BODY" }) => ({ code, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, repeat: false, target, ...mods });

test("⌃⌥C plays it from anywhere and brings the desk into view", () => {
  assert.equal(keyFor(key("KeyC", { ctrlKey: true, altKey: true }), false), "shortcut");
  assert.equal(keyFor(key("KeyC", { ctrlKey: true, altKey: true }), true), "shortcut");
});

test("C alone plays it only while the desk is on screen", () => {
  assert.equal(keyFor(key("KeyC"), true), "play");
  assert.equal(keyFor(key("KeyC"), false), null);
});

test("C with another modifier, a held key, or other keys do nothing", () => {
  for (const m of [{ metaKey: true }, { ctrlKey: true }, { altKey: true }, { shiftKey: true }, { repeat: true }])
    assert.equal(keyFor(key("KeyC", m), true), null);
  assert.equal(keyFor(key("KeyC", { ctrlKey: true, altKey: true, metaKey: true }), true), null);
  for (const c of ["KeyX", "Space", "Enter"]) assert.equal(keyFor(key(c), true), null);
});

test("typing in a field never plays it", () => {
  for (const t of [{ tagName: "INPUT" }, { tagName: "TEXTAREA" }, { tagName: "SELECT" }, { tagName: "DIV", isContentEditable: true }])
    assert.equal(keyFor(key("KeyC", {}, t), true), null);
});

test("C still works while the button has focus", () => {
  assert.equal(keyFor(key("KeyC", {}, { tagName: "BUTTON" }), true), "play");
});

// With Curtain running, the page still sees ⌃ and ⌥ go down and up, but never the C (#63).
import { chordWatcher } from "../src/demo.mjs";
const ev = (type, key, t, mods = {}) => ({ type, key, timeStamp: t, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, ...mods });
const run = (events) => { const w = chordWatcher(); return events.map((e) => w(e)).filter(Boolean); };

test("⌃ and ⌥ pressed and let go with nothing between: Curtain took the C", () => {
  assert.deepEqual(run([ev("keydown", "Control", 0, { ctrlKey: true }), ev("keydown", "Alt", 40, { ctrlKey: true, altKey: true }),
    ev("keyup", "Alt", 300, { ctrlKey: true }), ev("keyup", "Control", 320)]), ["taken"]);
  assert.deepEqual(run([ev("keydown", "Alt", 0, { altKey: true }), ev("keydown", "Control", 40, { ctrlKey: true, altKey: true }),
    ev("keyup", "Control", 300, { altKey: true }), ev("keyup", "Alt", 320)]), ["taken"]);
});

test("a key the page did see, or a third modifier, means it wasn't Curtain", () => {
  const down = [ev("keydown", "Control", 0, { ctrlKey: true }), ev("keydown", "Alt", 40, { ctrlKey: true, altKey: true })];
  const up = [ev("keyup", "Alt", 300, { ctrlKey: true }), ev("keyup", "Control", 320)];
  assert.deepEqual(run([...down, ev("keydown", "c", 100, { ctrlKey: true, altKey: true }), ...up]), []);
  assert.deepEqual(run([...down, ev("keydown", "Shift", 100, { ctrlKey: true, altKey: true, shiftKey: true }), ...up]), []);
  assert.deepEqual(run([...down, ev("keydown", "Meta", 100, { ctrlKey: true, altKey: true, metaKey: true }), ...up]), []);
});

test("only one of them, or held a long time, is not the shortcut", () => {
  assert.deepEqual(run([ev("keydown", "Control", 0, { ctrlKey: true }), ev("keyup", "Control", 200)]), []);
  assert.deepEqual(run([ev("keydown", "Control", 0, { ctrlKey: true }), ev("keydown", "Alt", 40, { ctrlKey: true, altKey: true }),
    ev("keyup", "Alt", 3000, { ctrlKey: true }), ev("keyup", "Control", 3020)]), []);
});

test("it counts again on the next press", () => {
  const press = (t) => [ev("keydown", "Control", t, { ctrlKey: true }), ev("keydown", "Alt", t + 40, { ctrlKey: true, altKey: true }),
    ev("keyup", "Alt", t + 300, { ctrlKey: true }), ev("keyup", "Control", t + 320)];
  assert.deepEqual(run([...press(0), ...press(1000)]), ["taken", "taken"]);
});
