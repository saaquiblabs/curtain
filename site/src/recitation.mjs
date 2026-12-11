// The notch's Quran recitation (#69): which reciters, which file, what comes next. Plain logic;
// the player is src/notch.ts. Audio: QuranicAudio (download.quranicaudio.com, by the Quran.com team:
// free, no ads), the owner's pick on #69, 2026-12-11, with the owner's two reciters. Each surah is
// one MP3, fetched only when the visitor presses play.

export const RECITERS = Object.freeze([
  { id: "maher", name: "Maher Al-Muaiqly", short: "Al-Muaiqly", path: "maher_almu3aiqly/year1440" },
  { id: "alafasy", name: "Mishary Alafasy", short: "Alafasy", path: "mishaari_raashid_al_3afaasee" },
]);

export const COUNT = 114;

/** The surah's file for a reciter: 001.mp3 … 114.mp3. */
export function audioUrl(reciterId, surah) {
  const r = RECITERS.find((x) => x.id === reciterId) ?? RECITERS[0];
  return `https://download.quranicaudio.com/quran/${r.path}/${String(surah).padStart(3, "0")}.mp3`;
}

/** The surah after (step 1) or before (step -1) this one, round from An-Nas to Al-Fatihah. */
export function step(surah, by) {
  return ((surah - 1 + by + COUNT * 2) % COUNT) + 1;
}

/** 0:00, 4:07, 1:02:09. Unknown (NaN, Infinity) reads as --:--. */
export function clock(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
  const s = Math.floor(seconds), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}
