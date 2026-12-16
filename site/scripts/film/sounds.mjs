// The film's sound (#70, owner 2026-12-14): no music and no instruments, drums included. Only
// everyday sounds, all made here from filtered noise, so nothing needs a licence: air moving
// (riser, whoosh, settle), the drapes' cloth, a trackpad click and a laptop key.
// mix(cues, seconds) places each cue at its time and returns a 48 kHz stereo 16-bit WAV.

const SR = 48000;

/** A seeded PRNG (mulberry32), so a render always sounds the same. */
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296 * 2 - 1;
};

/** Noise through a state-variable band-pass whose centre `fc(t)` and width `q` may move;
 *  `env(t)` shapes the loudness. t runs 0..1 over `dur` seconds. */
function band(dur, seed, fc, q, env, mode = "band") {
  const n = Math.round(dur * SR), out = new Float32Array(n), r = rng(seed);
  let low = 0, bp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = 2 * Math.sin(Math.PI * Math.min(fc(t), 9000) / SR);
    const high = r() - low - q * bp;
    bp += f * high; low += f * bp;
    out[i] = (mode === "low" ? low : bp) * env(t);
  }
  return out;
}

const stereo = (make) => [make(1), make(2)];
const bell = (t) => Math.sin(Math.PI * t) ** 2;
const exp = (a, b) => (t) => a * (b / a) ** t;

/** Air rising toward a reveal. */
const riser = (dur = 2.2) => stereo((s) => band(dur, 10 + s, exp(180, 3200), 0.7,
  (t) => t ** 2.4 * (t > 0.985 ? (1 - t) / 0.015 : 1) * 0.9));

/** The air settling after a reveal: a soft fall from bright to low, with a low rumble under it. */
const settle = (dur = 2.4) => stereo((s) => {
  const air = band(dur, 20 + s, exp(2600, 140), 0.9, (t) => Math.min(1, t * 60) * (1 - t) ** 2.2 * 0.8);
  const rum = band(dur, 30 + s, () => 70, 0.5, (t) => Math.min(1, t * 40) * (1 - t) ** 3 * 2.2, "low");
  return air.map((v, i) => v + rum[i]);
});

/** A camera move: air swelling past. */
const whoosh = (dur = 0.9) => stereo((s) => band(dur, 40 + s, (t) => 400 + 2600 * bell(t), 0.8, (t) => bell(t) * 0.75));

/** The drapes' cloth: a soft, slightly uneven brush of fabric. */
const swish = (dur = 1.6) => stereo((s) => {
  const flutter = rng(50 + s);
  let g = 1;
  return band(dur, 60 + s, (t) => 2400 + 900 * Math.sin(t * 9), 1.1, (t) => bell(t) ** 0.7 * 0.55).map((v, i) => { if (i % 480 === 0) g = 0.75 + 0.25 * flutter(); return v * g; });
});

/** A trackpad click: one crisp, short tick. */
const click = () => stereo((s) => {
  const tick = band(0.03, 70 + s, () => 3800, 0.35, (t) => (1 - t) ** 8 * 1.3);
  const body = band(0.03, 80 + s, () => 900, 0.3, (t) => (1 - t) ** 10 * 0.6);
  return tick.map((v, i) => v + body[i]);
});

/** A laptop key going down: a short tap with a little body. */
const key = () => stereo((s) => {
  const top = band(0.06, 90 + s, () => 2200, 0.4, (t) => (1 - t) ** 9 * 1.1);
  const thock = band(0.06, 100 + s, () => 260, 0.25, (t) => (1 - t) ** 6 * 1.4, "low");
  return top.map((v, i) => v + thock[i]);
});

// Each sound's loudness (RMS) at full gain: short ticks need more to be heard than long air.
const LEVEL = { riser: 0.13, settle: 0.2, whoosh: 0.09, swish: 0.11, click: 0.16, key: 0.2 };

export const SOUNDS = { riser, settle, whoosh, swish, click, key };

/** cues: [{ name, t, gain?, dur? }] in seconds. Returns a WAV file as a Buffer. */
export function mix(cues, seconds) {
  const n = Math.ceil(seconds * SR), L = new Float32Array(n), R = new Float32Array(n);
  for (const c of cues) {
    const make = SOUNDS[c.name];
    if (!make) continue;
    // Each sound brought to its own loudness (RMS) first, so LEVEL and the cue's gain alone set it.
    const [l, r] = make(c.dur), at = Math.round(c.t * SR);
    let e = 1e-12;
    for (let i = 0; i < l.length; i++) e += l[i] ** 2 + r[i] ** 2;
    const g = (c.gain ?? 1) * (LEVEL[c.name] ?? 0.1) / Math.sqrt(e / (2 * l.length));
    for (let i = 0; i < l.length && at + i < n; i++) { if (at + i >= 0) { L[at + i] += l[i] * g; R[at + i] += r[i] * g; } }
  }
  const k = 0.7; // tanh below rounds off any overlap that would clip
  const buf = Buffer.alloc(44 + n * 4);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE(Math.round(Math.tanh(L[i] * k) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.tanh(R[i] * k) * 32767), 46 + i * 4);
  }
  return buf;
}
