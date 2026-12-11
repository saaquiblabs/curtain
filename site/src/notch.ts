// The notch plays Quran recitation (#69, owner 2026-12-11): click it and it opens like a Dynamic
// Island, with play and pause, the surah and the reciter. While it plays, the closed notch widens a
// little to show it, as a MacBook's notch apps do. Written for this page; no other site's code.
//
// Audio: QuranicAudio (src/recitation.mjs), one MP3 per surah, fetched only when the visitor
// presses play (preload none). Nothing is fetched to open the island. When a surah ends the next
// one follows. The Mac's own Now Playing and media keys work too (Media Session).
// Fetched the first time a visitor points at, focuses or taps the notch (index.astro); its CSS
// comes with it, as a string, as Curtain's menu's does.
import css from "./styles/notch.css?inline";
import * as R from "./recitation.mjs";
import { SURAHS } from "./surahs.mjs";

const KEY = "curtain-recitation";
const sf = (name: string, cls = "") => `<i class="sf${cls && ` ${cls}`}" style="--i:url(/sf/${name}.webp)" aria-hidden="true"></i>`;

export function mount(mac: HTMLElement, notch: HTMLButtonElement) {
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
  let surah = 1, reciter = R.RECITERS[0].id;
  try { const k = JSON.parse(localStorage.getItem(KEY) ?? "{}"); if (k.surah >= 1 && k.surah <= R.COUNT) surah = k.surah; if (R.RECITERS.some((r) => r.id === k.reciter)) reciter = k.reciter; } catch { /* first visit */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ surah, reciter })); } catch { /* this visit only */ } };

  const isl = document.createElement("div");
  isl.className = "island"; isl.id = "island"; isl.hidden = true;
  isl.setAttribute("role", "dialog"); isl.setAttribute("aria-label", "Quran recitation");
  isl.innerHTML = `<div class="is-in">
<div class="is-top"><span class="is-art" aria-hidden="true"><b></b></span><span class="is-what"><b class="is-name"></b><span class="is-sub"></span></span><span class="is-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>
<div class="is-time"><span class="is-at">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Position in the surah" disabled><span class="is-len">--:--</span></div>
<div class="is-ctl">
<span class="is-rec" role="radiogroup" aria-label="Reciter">${R.RECITERS.map((r) => `<button type="button" role="radio" data-r="${r.id}">${r.short}</button>`).join("")}</span>
<span class="is-play"><button type="button" class="is-prev" aria-label="Previous surah">${sf("backward.fill")}</button><button type="button" class="is-pp" aria-label="Play">${sf("play.fill")}</button><button type="button" class="is-next" aria-label="Next surah">${sf("forward.fill")}</button></span>
<label class="is-pick"><span class="sr">Surah</span><select>${SURAHS.map(([name], i) => `<option value="${i + 1}">${i + 1}. ${name}</option>`).join("")}</select></label>
</div>
<p class="is-src">Recitation from <a href="https://quranicaudio.com" target="_blank" rel="noopener">QuranicAudio</a></p></div>`;
  mac.append(isl);
  notch.setAttribute("aria-controls", isl.id);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => isl.querySelector<T>(sel)!;
  const pp = $<HTMLButtonElement>(".is-pp"), seek = $<HTMLInputElement>(".is-time input"), pick = $<HTMLSelectElement>("select");

  // The audio exists only once the visitor presses play.
  let audio: HTMLAudioElement | null = null, failed = false;
  const playing = () => !!audio && !audio.paused;
  const draw = () => {
    const [name, english, arabic] = SURAHS[surah - 1], r = R.RECITERS.find((x) => x.id === reciter)!;
    $(".is-name").textContent = name;
    $(".is-sub").textContent = failed ? "Couldn’t load it. Check your connection and press play." : `${english} · ${r.name}`;
    $(".is-art b").textContent = arabic;
    pick.value = String(surah);
    for (const b of isl.querySelectorAll<HTMLElement>("[data-r]")) b.setAttribute("aria-checked", String(b.dataset.r === reciter));
    const on = playing();
    pp.setAttribute("aria-label", on ? "Pause" : "Play");
    $(".is-pp .sf").style.setProperty("--i", `url(/sf/${on ? "pause" : "play"}.fill.webp)`);
    mac.toggleAttribute("data-reciting", on); isl.toggleAttribute("data-playing", on);
    notch.setAttribute("aria-label", on ? `Quran recitation: ${name}, ${r.name}, playing` : "Quran recitation");
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = audio ? (on ? "playing" : "paused") : "none";
      if (audio) navigator.mediaSession.metadata = new MediaMetadata({ title: `${name} · ${english}`, artist: r.name, album: "The Quran", artwork: [{ src: "/icon-168.webp", sizes: "168x168", type: "image/webp" }] });
    }
  };
  const tick = () => {
    if (!audio) return;
    $(".is-at").textContent = R.clock(audio.currentTime); $(".is-len").textContent = R.clock(audio.duration);
    if (Number.isFinite(audio.duration) && document.activeElement !== seek) seek.value = String(Math.round((audio.currentTime / audio.duration) * 1000));
    seek.style.setProperty("--p", String(+seek.value / 1000));
    seek.disabled = !Number.isFinite(audio.duration);
  };
  const load = () => {
    if (!audio) {
      audio = new Audio(); audio.preload = "none";
      for (const ev of ["play", "pause", "playing"]) audio.addEventListener(ev, draw);
      for (const ev of ["timeupdate", "durationchange", "loadedmetadata"]) audio.addEventListener(ev, tick);
      audio.addEventListener("ended", () => go(R.step(surah, 1), true));
      audio.addEventListener("error", () => { failed = true; draw(); });
    }
    audio.src = R.audioUrl(reciter, surah); failed = false;
    seek.value = "0"; tick();
  };
  const play = () => {
    if (!audio || !audio.src) load();
    audio!.play().catch(() => { /* the error event says so */ });
  };
  const pause = () => audio?.pause();
  // A new surah or reciter: plays on if it was playing, else waits for play.
  const go = (n: number, keepPlaying = playing()) => {
    surah = n; keep();
    if (audio) { audio.pause(); load(); if (keepPlaying) play(); }
    draw();
  };

  pp.addEventListener("click", () => (playing() ? pause() : play()));
  $(".is-prev").addEventListener("click", () => go(R.step(surah, -1)));
  $(".is-next").addEventListener("click", () => go(R.step(surah, 1)));
  pick.addEventListener("change", () => go(+pick.value));
  for (const b of isl.querySelectorAll<HTMLButtonElement>("[data-r]")) b.addEventListener("click", () => {
    if (b.dataset.r === reciter) return;
    reciter = b.dataset.r!; keep(); go(surah);
  });
  seek.addEventListener("input", () => { seek.style.setProperty("--p", String(+seek.value / 1000)); if (audio && Number.isFinite(audio.duration)) audio.currentTime = (+seek.value / 1000) * audio.duration; });
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    ms.setActionHandler("play", play); ms.setActionHandler("pause", pause);
    ms.setActionHandler("previoustrack", () => go(R.step(surah, -1))); ms.setActionHandler("nexttrack", () => go(R.step(surah, 1)));
  }

  // The island grows out of the notch, and back into it.
  const open = () => {
    if (!isl.hidden && "open" in isl.dataset) return;
    isl.hidden = false; void isl.offsetWidth; isl.dataset.open = "";
    notch.setAttribute("aria-expanded", "true"); draw();
    pp.focus({ preventScroll: true });
  };
  const close = (refocus = false) => {
    if (isl.hidden || !("open" in isl.dataset)) return;
    delete isl.dataset.open; notch.setAttribute("aria-expanded", "false");
    const done = () => { if (!("open" in isl.dataset)) isl.hidden = true; };
    matchMedia("(prefers-reduced-motion: reduce)").matches ? setTimeout(done, 150) : isl.addEventListener("transitionend", done, { once: true });
    setTimeout(done, 600);
    if (refocus) notch.focus({ preventScroll: true });
  };
  document.addEventListener("pointerdown", (e) => { const t = e.target as Element; if (!isl.contains(t) && !notch.contains(t)) close(); });
  isl.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); close(true); } });
  isl.addEventListener("focusout", (e) => { const t = e.relatedTarget as Element | null; if (t && !isl.contains(t) && t !== notch) close(); });
  draw();
  return { toggle: () => (isl.hidden ? open() : close(true)) };
}
