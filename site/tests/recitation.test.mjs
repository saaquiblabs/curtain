// The notch's recitation player (#69): files, order and times (src/recitation.mjs, src/surahs.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import * as R from "../src/recitation.mjs";
import { SURAHS } from "../src/surahs.mjs";

test("the owner's two reciters, each a QuranicAudio folder", () => {
  assert.deepEqual(R.RECITERS.map((r) => r.name), ["Maher Al-Muaiqly", "Mishary Alafasy"]);
  assert.equal(R.audioUrl("alafasy", 1), "https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/001.mp3");
  assert.equal(R.audioUrl("maher", 114), "https://download.quranicaudio.com/quran/maher_almu3aiqly/year1440/114.mp3");
  assert.equal(R.audioUrl("nobody", 36), R.audioUrl("maher", 36), "an unknown reciter falls back to the first");
});

test("next and previous go round the 114 surahs", () => {
  assert.equal(R.step(1, 1), 2);
  assert.equal(R.step(114, 1), 1);
  assert.equal(R.step(1, -1), 114);
});

test("times read as a player shows them", () => {
  assert.equal(R.clock(0), "0:00");
  assert.equal(R.clock(247.9), "4:07");
  assert.equal(R.clock(3729), "1:02:09");
  assert.equal(R.clock(NaN), "--:--");
  assert.equal(R.clock(Infinity), "--:--");
});

test("all 114 surahs, named in three ways", () => {
  assert.equal(SURAHS.length, R.COUNT);
  assert.deepEqual(SURAHS[0].slice(0, 2), ["Al-Fatihah", "The Opener"]);
  assert.equal(SURAHS[113][0], "An-Nas");
  assert.ok(SURAHS.every((s) => s.length === 3 && s.every((x) => typeof x === "string" && x)));
});
