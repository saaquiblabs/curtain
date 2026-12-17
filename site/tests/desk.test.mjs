// The page's desk rules (src/playground.mjs) on the app's own table of cases (Tests/desk/cases.json,
// also run by `make test` against Sources/Screens/Desk.swift), so the two can't drift apart (#29).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as P from "../src/playground.mjs";

const { cases } = JSON.parse(readFileSync(new URL("../../Tests/desk/cases.json", import.meta.url), "utf8"));
const deskOf = (c) => c.desk.map((s) => ({ id: s.id, name: s.id, builtin: s.builtin, brightness: 1, state: s.state, bounds: { x: 0, y: 0, w: 1, h: 1 } }));

for (const c of cases) {
  if (c.canDarken) test(`can darken: ${c.what}`, () => {
    for (const [id, want] of Object.entries(c.canDarken)) assert.equal(P.canTurnOff(deskOf(c), id), want, id);
  });
  if (c.toggle) test(`the shortcut: ${c.what}`, () => {
    const after = P.toggleAll(deskOf(c), c.toggle.keep);
    assert.deepEqual(Object.fromEntries(after.map((s) => [s.id, s.state])), c.toggle.leaves);
  });
}
