// The home page tells the story in site/src/story.md, one section per beat, in order (#64).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const story = read("../src/story.md");
// The first screen's Mac is its own component (#69); read it where the page places it.
// The giant MacBook and the ⌃⌥C desk likewise (#70).
const part = (name) => read(`../src/components/${name}.astro`).replace(/^---[\s\S]*?---/, "").replace(/<style[\s\S]*?<\/style>/g, "");
const page = read("../src/pages/index.astro").replace("<Mac />", part("Mac")).replace("<Laptop />", part("Laptop")).replace("<Desk />", part("Desk"));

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
  const css = page.slice(page.indexOf("<style"));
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
test("scroll-driven rules use longhands, so the minifier can't fold the timeline away", () => {
  for (const m of page.matchAll(/\{([^{}]*animation-timeline[^{}]*)\}/g)) {
    assert.doesNotMatch(m[1], /(?:^|[;\s])animation:/, `shorthand beside a timeline: ${m[1].trim().slice(0, 90)}`);
  }
});

test("the story is agreed, and the maker's note is the owner's", () => {
  assert.doesNotMatch(story, /DRAFT|TO WRITE/, "story.md still says it's a draft");
  assert.match(page, /class="letter\b/, "the page shows the maker's letter");
  assert.match(page, /Saaquib Labs<small>/, "the letter is signed");
});
