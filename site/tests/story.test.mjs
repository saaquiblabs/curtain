// The home page tells the story in site/src/story.md, one section per beat, in order (#64).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const story = read("../src/story.md");
const page = read("../src/pages/index.astro");

const beats = [...story.matchAll(/^## \d+\. ([a-z]+):/gm)].map((m) => m[1]);
const sections = [...page.matchAll(/<section\b[^>]*>/g)].map((m) => m[0]);

test("the story has its beats", () => {
  assert.ok(beats.length >= 6, `story.md lists beats as "## N. id: title" (found ${beats.length})`);
  assert.equal(new Set(beats).size, beats.length, "every beat id is used once");
});

test("every section on the page is one beat, in the story's order", () => {
  const onPage = sections.map((s) => s.match(/data-beat="([a-z]+)"/)?.[1]);
  assert.ok(!onPage.includes(undefined), `a section without data-beat: ${sections[onPage.indexOf(undefined)]}`);
  assert.deepEqual(onPage, beats);
});

test("the story is agreed, and the maker's note is the owner's", () => {
  assert.doesNotMatch(story, /DRAFT|TO WRITE/, "story.md still says it's a draft");
  assert.match(page, /class="note"/, "the page shows the maker's note");
  assert.match(page, /Saaquib Labs<\/p>/, "the note is signed");
});
