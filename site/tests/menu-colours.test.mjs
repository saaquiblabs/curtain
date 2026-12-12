// The page's menu (src/styles/playmenu.css) draws its colours from the app's (Sources/Theme.swift),
// token for token. Where the page is meant to differ, the difference is listed below with its
// reason, so drift from the app is a test failure, not something found by eye (#70).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const swift = read("../../Sources/Theme.swift");
// The menu's own block: its first rule (the ones after it are Increase Contrast's).
const css = read("../src/styles/playmenu.css").match(/\.pmenu\{([^}]*)\}/)[1];

// Theme.swift: the named palette, then each `static let name = …dynamic(light, dark…)…`.
const named = Object.fromEntries([...swift.matchAll(/(\w+) = (0x[0-9A-F]{6})/g)].map((m) => [m[1], m[2]]));
const colour = (hex, alpha = 1) => {
  const n = parseInt(named[hex] ?? hex, 16);
  return [n >> 16 & 255, n >> 8 & 255, n & 255, Number(alpha)];
};
const rgbArg = /rgb\((\w+)(?:, ([\d.]+))?\)/;
const theme = {};
for (const m of swift.matchAll(/static let (\w+) = ([\s\S]*?)(?=\n\s*(?:static |\/\/\/|\/\/ MARK|\}))/g)) {
  const sides = [...m[2].matchAll(/dynamic\(\s*(rgb\([^)]*\)),\s*(rgb\([^)]*\))/g)].map((d) =>
    [d[1], d[2]].map((r) => { const [, h, a] = r.match(rgbArg); return colour(h, a); }));
  if (sides.length) theme[m[1]] = sides;
}

// playmenu.css: each `--token:light-dark(day,night)`.
const parse = (s) => {
  s = s.trim();
  if (s === "transparent") return [0, 0, 0, 0];
  if (s.startsWith("#")) { const h = s.length === 4 ? [...s.slice(1)].map((c) => c + c).join("") : s.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(1); }
  const m = s.match(/^rgb\((\d+) (\d+) (\d+) \/ ([\d.]+)\)$/);
  assert.ok(m, `can't read ${s}`);
  return [...m.slice(1, 4).map(Number), Number(m[4])];
};
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):light-dark\(((?:[^()]|\([^)]*\))*?),((?:[^()]|\([^)]*\))*?)\)/g)]
  .map((m) => [m[1], [parse(m[2]), parse(m[3])]]));

// Which of Theme's colours each token is ([name, index] where Theme gives a pair, as fill).
const from = {
  text: "text", text2: "textSecondary", faint: "textFaint", acc: "accent", "acc-hover": "solidPillHover", "on-acc": "solidPillText",
  panel: "panel", "panel-edge": "panelEdge", row: "row", "row-hover": "rowHover", "row-edge": "rowEdge",
  "row-shadow": "rowShadow", "row-shadow-hover": "rowShadowHover", badge: "badge", "badge-off": "badgeOff",
  pill: "pill", "pill-edge": "pillEdge", "pill-hover": "pillHover", "pill-edge-hover": "pillEdgeHover", "pill-text-hover": "pillTextHover",
  "pill-shadow": "pillShadow", glow: "solidPillGlow", "glow-hover": "solidPillGlowHover", track: "track", "track-hover": "trackHover",
  "track-shade": "trackShade", "fill-a": ["fill", 0], "fill-b": ["fill", 1], "fill-weave": "fillWeave", "fill-hi": "fillHighlight",
  "fill-glow": "fillGlow", "knob-mark": "knobMark", "pct-on": "percentOnFill", "sw-off": "switchOff", "sw-off-hover": "switchOffHover",
  "sw-glow": "switchGlow", "sw-glow-hover": "switchGlowHover", pa: "pleatLight", pb: "pleatDark", "drape-shadow": "curtainShadow",
  bezel: "bezel", "bezel-edge": "bezelEdge",
};

// Where the page means to differ: "token day|night": why.
const NIGHT = "Night on the page is deep graphite with Curtain's dusk blue, not the app's twilight and afterglow (owner's pick, #70 round 7)";
const DAY = "By day the page's surfaces are more solid than the app's, so they read apart on the busy desktop (#69 round 5)";
const OVERRIDES = {
  "panel day": DAY,
  "row day": DAY,
  "row-hover day": DAY,
  "row-edge day": DAY,
  "text night": NIGHT,
  "text2 night": NIGHT,
  "faint night": NIGHT,
  "acc night": NIGHT,
  "acc-hover night": NIGHT,
  "on-acc night": NIGHT,
  "panel night": NIGHT,
  "panel-edge night": NIGHT,
  "row night": NIGHT,
  "row-hover night": NIGHT,
  "row-edge night": NIGHT,
  "badge night": NIGHT,
  "pill-hover night": NIGHT,
  "pill-edge-hover night": NIGHT,
  "pill-text-hover night": NIGHT,
  "glow night": NIGHT,
  "glow-hover night": NIGHT,
  "fill-a night": NIGHT,
  "fill-b night": NIGHT,
  "fill-weave night": NIGHT,
  "fill-hi night": NIGHT,
  "fill-glow night": NIGHT,
  "knob-mark night": NIGHT,
  "pct-on night": NIGHT,
  "sw-glow night": NIGHT,
  "sw-glow-hover night": NIGHT,
  "pa night": NIGHT,
  "pb night": NIGHT,
  "bezel night": NIGHT,
};

const same = (a, b) => (a[3] === 0 && b[3] === 0) || a.slice(0, 3).every((v, i) => v === b[i]) && Math.abs(a[3] - b[3]) < 0.005;
const show = ([r, g, b, a]) => `rgb(${r} ${g} ${b} / ${a})`;

test("every mapped token is in the CSS and in Theme.swift", () => {
  for (const [t, n] of Object.entries(from)) {
    assert.ok(tokens[t], `--${t} is in playmenu.css`);
    assert.ok(theme[Array.isArray(n) ? n[0] : n], `Theme.${n} is in Theme.swift`);
  }
});

test("the menu's colours are Theme.swift's, apart from the listed differences", () => {
  const drift = [];
  for (const [t, n] of Object.entries(from)) {
    const [name, i] = Array.isArray(n) ? n : [n, 0];
    const app = theme[name][i];
    ["day", "night"].forEach((side, k) => {
      const key = `${t} ${side}`;
      if (key in OVERRIDES) return;
      if (!same(tokens[t][k], app[k])) drift.push(`--${t} (${side}): page ${show(tokens[t][k])}, Theme.${name} ${show(app[k])}`);
    });
  }
  assert.deepEqual(drift, [], `the page's menu drifted from Theme.swift; match it or list it in OVERRIDES:\n${drift.join("\n")}`);
});

test("every listed difference is still a difference", () => {
  for (const key of Object.keys(OVERRIDES)) {
    const [t, side] = key.split(" ");
    const n = from[t]; const [name, i] = Array.isArray(n) ? n : [n, 0];
    const k = side === "day" ? 0 : 1;
    assert.ok(!same(tokens[t][k], theme[name][i][k]), `${key} now matches Theme.swift: drop it from OVERRIDES`);
  }
});
