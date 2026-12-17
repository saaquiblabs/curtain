// The home page tells the story in site/src/story.md, one section per beat, in order (#64).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const story = read("../src/story.md");
// The page is the page plus its components (#69, #70): each <Name /> it imports from
// src/components/ is read where the page places it, its own components in turn.
const comp = (src, from) => {
  const fm = src.match(/^---([\s\S]*?)---/)?.[1] ?? "";
  let out = src.replace(/^---[\s\S]*?---/, "").replace(/<style[\s\S]*?<\/style>/g, "");
  for (const [, name, path] of fm.matchAll(/^import (\w+) from "(\.[^"]+\.astro)";/gm)) {
    const url = new URL(path, from);
    out = out.replace(`<${name} />`, () => comp(readFileSync(url, "utf8"), url));
  }
  return out;
};
const indexURL = new URL("../src/pages/index.astro", import.meta.url);
const page = comp(read("../src/pages/index.astro"), indexURL);

// The page's CSS where it's written: the components' <style> (where the scroll timelines live:
// Laptop's steps) and every stylesheet under src/styles/ (the page's and the Mac's are there, split
// by part). comp() strips the components' styles for the markup checks, so the motion checks read
// them from here.
const styleOf = (src) => [...src.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const under = (dir, ext) => readdirSync(new URL(dir, import.meta.url), { recursive: true }).filter((f) => f.endsWith(ext)).map((f) => read(dir + f));
const css = [
  ...under("../src/pages/", ".astro").map(styleOf),
  ...under("../src/components/", ".astro").map(styleOf),
  ...under("../src/styles/", ".css"),
].join("\n");

const beats = [...story.matchAll(/^## \d+\. ([a-z]+):/gm)].map((m) => m[1]);
const sections = [...page.matchAll(/<section\b[^>]*>/g)].map((m) => m[0]);

test("the story has its beats", () => {
  assert.ok(beats.length >= 4, `story.md lists beats as "## N. id: title" (found ${beats.length})`);
  assert.equal(new Set(beats).size, beats.length, "every beat id is used once");
});

test("every section on the page is one beat, in the story's order", () => {
  const onPage = sections.map((s) => s.match(/data-beat="([a-z]+)"/)?.[1]);
  assert.ok(!onPage.includes(undefined), `a section without data-beat: ${sections[onPage.indexOf(undefined)]}`);
  assert.deepEqual(onPage, beats);
});

// One idea per screen (#66): each beat is a full-window screen with one headline and at most one
// action, the one its beat names. The action carries data-action (Brew passes it to its box).
const body = (id) => page.match(new RegExp(`<section\\b[^>]*data-beat="${id}"[^>]*>([\\s\\S]*?)</section>`))[1];
const tag = (id) => sections.find((s) => s.includes(`data-beat="${id}"`));
const action = (id) => story.match(new RegExp(`^## \\d+\\. ${id}:[\\s\\S]*?\\*\\*Action:\\*\\* (.+)`, "m"))[1];

test("every beat is one screen with one headline", () => {
  for (const id of beats) {
    assert.match(tag(id), /class="[^"]*\bscreen\b/, `${id} is not a .screen`);
    const heads = body(id).match(/<h[12]\b/g) ?? [];
    assert.equal(heads.length, 1, `${id} has ${heads.length} headlines`);
  }
});

test("every screen has the one action its beat names, or none", () => {
  for (const id of beats) {
    const want = /^none\b/i.test(action(id)) ? 0 : 1;
    const got = (body(id).match(/\bdata-action\b/g) ?? []).length;
    assert.equal(got, want, `${id}: story says "${action(id)}", page has ${got} data-action`);
  }
});

test("scroll motion only runs for people who haven't asked for less", () => {
  // Every block opened by the no-preference query, by brace matching.
  const kept = [];
  for (const m of css.matchAll(/@media \(prefers-reduced-motion:no-preference\)[^{]*\{/g)) {
    let i = m.index + m[0].length, depth = 1;
    while (depth) depth += css[i] === "{" ? 1 : css[i] === "}" ? -1 : 0, i++;
    kept.push([m.index, i]);
  }
  const uses = [...css.matchAll(/animation-timeline/g)];
  assert.ok(uses.length > 0, "the screens move on scroll");
  for (const u of uses) assert.ok(kept.some(([a, b]) => u.index > a && u.index < b), `animation-timeline outside a no-preference block at ${u.index}`);
});

// The build's minifier (Lightning CSS) folds animation-timeline into an animation shorthand in the
// same rule, and Chrome drops that shorthand (the timeline is reset-only there): nothing moved. So a
// scroll-driven rule names its animation in longhands, never the shorthand.
const shorthandBesideTimeline = (text) => {
  const rules = [...text.matchAll(/\{([^{}]*animation-timeline[^{}]*)\}/g)].map((m) => m[1]);
  assert.ok(rules.length > 0, "the screens move on scroll");
  for (const r of rules) assert.doesNotMatch(r, /(?:^|[;\s{])animation:/, `shorthand beside a timeline: ${r.trim().slice(0, 90)}`);
};
test("scroll-driven rules use longhands, so the minifier can't fold the timeline away", () => shorthandBesideTimeline(css));

// The same check on what ships: the minified CSS Astro inlines into dist/index.html (after npm run
// build). Skipped when there's no build; verify always builds first.
const built = new URL("../dist/index.html", import.meta.url);
test("the built page keeps every scroll timeline (no folded shorthand)", { skip: !existsSync(built) && "no build in dist/" }, () => {
  shorthandBesideTimeline(styleOf(readFileSync(built, "utf8")));
});
