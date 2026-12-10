// The header's frosted glass (#65, ported from saaquiblabs.com's Header.astro): thick enough that
// the page reads only as a blur behind it, and its words stay readable over the darkest and
// lightest things that scroll under it, by day and by night. Reads the tokens from site.css.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/styles/site.css", import.meta.url), "utf8");

// The three token blocks: day (:root), night by the Mac, night by the lamp.
const day = css.match(/:root\{([^}]*)\}/)[1];
const nightMac = css.match(/@media \(prefers-color-scheme:dark\)\{:root:not\(\[data-theme=light\]\)\{([^}]*)\}/)[1];
const nightLamp = css.match(/:root\[data-theme=dark\]\{([^}]*)\}/)[1];
const token = (block, name) => {
  const m = block.match(new RegExp(`--${name}:([^;]+);`));
  assert.ok(m, `--${name} is set`);
  return m[1].trim();
};

const rgb = (s) => {
  if (s.startsWith("#")) return { c: [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), a: 1 };
  const m = s.match(/^rgb\((\d+) (\d+) (\d+) \/ (\.?\d*\.?\d+)\)$/);
  assert.ok(m, `${s} is rgb(r g b / a) or #rrggbb`);
  return { c: m.slice(1, 4).map(Number), a: Number(m[4]) };
};
const lum = (c) => {
  const [r, g, b] = c.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const over = (glass, behind) => glass.c.map((v, i) => v * glass.a + behind[i] * (1 - glass.a));

// What can sit under the header: the extremes, and the page's own darkest and lightest fills
// (the desk, the terminal, the wall and the afterglow button; src/pages/index.astro, site.css).
const behindByDay = ["#000000", "#1C2030", "#24293A", "#3F4C7C"];
const behindByNight = ["#FFFFFF", "#F0C9A6", "#E8B98F", "#C9A48A", "#FAFAF7"];

for (const [look, block, behind] of [["day", day, behindByDay], ["night (Mac)", nightMac, behindByNight], ["night (lamp)", nightLamp, behindByNight]]) {
  test(`${look}: the header's words are readable over anything that scrolls under it`, () => {
    const glass = rgb(token(block, "glass"));
    assert.ok(glass.a < 1, "the fill is glass, not solid");
    for (const b of behind) {
      const fill = over(glass, rgb(b).c);
      for (const name of ["text", "t2"]) {
        const ratio = contrast(rgb(token(block, name)).c, fill);
        assert.ok(ratio >= 4.5, `--${name} over the glass on ${b}: ${ratio.toFixed(2)} < 4.5`);
      }
    }
  });
}

test("both night blocks give the header the same glass", () => {
  for (const name of ["glass", "glass-edge", "glass-shadow"]) assert.equal(token(nightMac, name), token(nightLamp, name));
});

const rule = (sel) => {
  const m = css.match(new RegExp(`(?:^|\\})${sel.replace(/[.[\]()]/g, "\\$&")}\\{([^}]*)\\}`, "m"));
  assert.ok(m, `${sel} has a rule`);
  return m[1];
};

test("the bar is thick frosted glass: strong blur and saturation, tinted, a lit top edge, a soft shadow", () => {
  const bar = rule(".hbar");
  assert.match(bar, /background:var\(--glass\)/);
  for (const prop of ["backdrop-filter", "-webkit-backdrop-filter"]) {
    const m = bar.match(new RegExp(`(?:^|;)${prop}:blur\\((\\d+)px\\) saturate\\(([\\d.]+)\\)`));
    assert.ok(m, `${prop} is blur + saturate`);
    assert.ok(Number(m[1]) >= 20, `blur ${m[1]}px is strong`);
    assert.ok(Number(m[2]) >= 1.5, `saturate ${m[2]} is strong`);
  }
  assert.match(bar, /box-shadow:inset 0 1px 0 var\(--glass-edge\),var\(--glass-shadow\)/);
});

test("on desktop the header opens up: only the links sit in a glass pill, a progressive blur under it", () => {
  const desk = css.match(/@media \(min-width:1001px\)\{\n([\s\S]*?)\n\}/)[1];
  assert.match(desk, /\.hb-blur\{display:block\}/);
  assert.match(desk, /\.hbar\{background:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none/);
  assert.match(desk, /\.hbar nav\{[^}]*background:var\(--glass\);-webkit-backdrop-filter:blur\(16px\) saturate\(1\.8\);backdrop-filter:blur\(16px\) saturate\(1\.8\)/);
  assert.match(desk, /\.hbar\[data-dark\] \.brand\{color:#E9EAF0\}/);
  assert.match(css, /@media \(min-width:1001px\) and \(prefers-reduced-transparency:reduce\)\{\.hb-blur\{display:none\}\.hbar nav\{background:var\(--bg\)/);
});

test("without backdrop-filter, or with reduced transparency, the bar is solid", () => {
  assert.match(css, /@supports not \(\(-webkit-backdrop-filter:blur\(1px\)\) or \(backdrop-filter:blur\(1px\)\)\)\{\.hbar\{background:var\(--bg\)\}\}/);
  assert.match(css, /@media \(prefers-reduced-transparency:reduce\)\{\.hbar\{background:var\(--bg\);-webkit-backdrop-filter:none;backdrop-filter:none\}\}/);
});

// The build's minifier (Lightning CSS) keeps only the last of the pair: with -webkit- last, Chrome
// got no blur at all (the header was never frosted there before #65). saaquiblabs's order.
test("every backdrop-filter in the page's styles comes after its -webkit- twin", async () => {
  const { readdirSync } = await import("node:fs");
  const dir = new URL("../src/", import.meta.url);
  for (const f of readdirSync(dir, { recursive: true }).filter((f) => /\.(astro|css)$/.test(f))) {
    const text = readFileSync(new URL(f, dir), "utf8");
    for (const m of text.matchAll(/(?<!-webkit-)backdrop-filter:[^;}]*[;}]\s*-webkit-backdrop-filter/g)) {
      assert.fail(`${f}: -webkit-backdrop-filter after backdrop-filter: ${m[0]}`);
    }
  }
});
