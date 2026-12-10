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
