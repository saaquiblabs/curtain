// The notch plays Quran recitation (#69, owner 2026-12-11). Closed, it's a live activity: the
// notch widened a little, the surah's art left of the camera and bars right of it, so it shows
// something is playing. Pointed at (or focused, or tapped) it grows into the player as the same
// black shape: the surah, the reciter, where it is, play and pause. Written for this page, after
// how notch apps on the Mac behave; no other app's or site's code.
//
// Audio: QuranicAudio (src/recitation.mjs), one MP3 per surah, fetched only when the visitor
// presses play (preload none). Nothing is fetched to open the player. When a surah ends the next
// one follows. The Mac's own Now Playing and media keys work too (Media Session).
// Fetched the first time a visitor points at, focuses or taps the notch (index.astro); the
// player's CSS comes with it, as a string, as Curtain's menu's does. The notch's own shape (closed
// and open) is the page's CSS (src/components/Mac.astro), so it's there before this loads.
import css from "./styles/notch.css?inline";
import * as R from "./recitation.mjs";
import { SURAHS } from "./surahs.mjs";

const KEY = "curtain-recitation";
const sf = (name: string, cls = "") => `<i class="sf${cls && ` ${cls}`}" style="--i:url(/sf/${name}.webp)" aria-hidden="true"></i>`;

export function mount(mac: HTMLElement, notch: HTMLElement) {
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
  // what's kept between visits: the surah, the reciter, the volume and whether it's muted
  let surah = 1, reciter = R.RECITERS[0].id, volume = 0.8, muted = false;
  try {
    const k = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (k.surah >= 1 && k.surah <= R.COUNT) surah = k.surah;
    if (R.RECITERS.some((r) => r.id === k.reciter)) reciter = k.reciter;
    if (typeof k.volume === "number" && k.volume >= 0 && k.volume <= 1) volume = k.volume;
    muted = k.muted === true;
  } catch { /* first visit */ }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ surah, reciter, volume, muted })); } catch { /* this visit only */ } };

  const hit = notch.querySelector<HTMLButtonElement>(".n-hit")!, panel = notch.querySelector<HTMLElement>(".n-panel")!;
  panel.innerHTML = `<div class="np-top"><span class="np-tab">${sf("book.closed.fill")}Quran</span><span class="np-right"><span class="np-vol"><button type="button" class="np-mute" aria-label="Mute">${sf("speaker.wave.3.fill")}</button><input type="range" min="0" max="100" aria-label="Volume"></span><a class="np-src" href="https://quranicaudio.com" target="_blank" rel="noopener">QuranicAudio</a></span></div>
<div class="np-main"><span class="np-art" aria-hidden="true"><b></b></span>
<span class="np-what"><b class="np-name"></b><span class="np-sub"></span>
<span class="np-time"><span class="np-at">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="Position in the surah" disabled><span class="np-len">--:--</span></span></span></div>
<div class="np-ctl">
<span class="np-rec" role="radiogroup" aria-label="Reciter">${R.RECITERS.map((r) => `<button type="button" role="radio" data-r="${r.id}">${r.short}</button>`).join("")}</span>
<span class="np-play"><button type="button" class="np-prev" aria-label="Previous surah">${sf("backward.fill")}</button><button type="button" class="np-pp" aria-label="Play">${sf("play.fill")}</button><button type="button" class="np-next" aria-label="Next surah">${sf("forward.fill")}</button></span>
<label class="np-pick"><span class="sr">Surah</span><select>${SURAHS.map(([name], i) => `<option value="${i + 1}">${i + 1}. ${name}</option>`).join("")}</select></label>
</div>`;
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => panel.querySelector<T>(sel)!;
  const pp = $<HTMLButtonElement>(".np-pp"), seek = $<HTMLInputElement>(".np-time input"), pick = $<HTMLSelectElement>("select");
  const vol = $<HTMLInputElement>(".np-vol input"), mute = $<HTMLButtonElement>(".np-mute");

  // The audio exists only once the visitor presses play.
  let audio: HTMLAudioElement | null = null, failed = false;
  const playing = () => !!audio && !audio.paused;
  const draw = () => {
    const [name, english, arabic] = SURAHS[surah - 1], r = R.RECITERS.find((x) => x.id === reciter)!;
    $(".np-name").textContent = name;
    $(".np-sub").textContent = failed ? "Couldn’t load it. Check your connection and press play." : `${english} · ${r.name}`;
    $(".np-art b").textContent = arabic;
    pick.value = String(surah);
    for (const b of panel.querySelectorAll<HTMLElement>("[data-r]")) b.setAttribute("aria-checked", String(b.dataset.r === reciter));
    const on = playing();
    pp.setAttribute("aria-label", on ? "Pause" : "Play");
    $(".np-pp .sf").style.setProperty("--i", `url(/sf/${on ? "pause" : "play"}.fill.webp)`);
    // Until the visitor plays, the activity shows what's ready to play; once they pause, it rests.
    notch.dataset.play = on ? "playing" : audio ? "paused" : "preview";
    mac.toggleAttribute("data-reciting", on);
    hit.setAttribute("aria-label", on ? `Quran recitation: ${name}, ${r.name}, playing` : `Quran recitation: ${name}, ${r.name}`);
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = audio ? (on ? "playing" : "paused") : "none";
      if (audio) navigator.mediaSession.metadata = new MediaMetadata({ title: `${name} · ${english}`, artist: r.name, album: "The Quran", artwork: [{ src: "/icon-168.webp", sizes: "168x168", type: "image/webp" }] });
    }
  };
  // The volume: the slider and the speaker (mute) beside it, kept between visits. (iPhones and
  // iPads keep the volume to their own buttons; mute still works there.)
  const sound = () => {
    if (audio) { audio.volume = volume; audio.muted = muted; }
    const quiet = muted || volume === 0;
    vol.value = String(Math.round(volume * 100)); vol.style.setProperty("--p", String(quiet ? 0 : volume));
    mute.setAttribute("aria-label", muted ? "Unmute" : "Mute"); mute.setAttribute("aria-pressed", String(muted));
    mute.querySelector<HTMLElement>(".sf")!.style.setProperty("--i", `url(/sf/${quiet ? "speaker.slash.fill" : volume < 0.4 ? "speaker.fill" : "speaker.wave.3.fill"}.webp)`);
  };
  vol.addEventListener("input", () => { volume = +vol.value / 100; muted = false; sound(); });
  vol.addEventListener("change", keep);
  mute.addEventListener("click", () => { muted = !muted; if (!muted && volume === 0) volume = 0.5; sound(); keep(); });
  sound();
  const tick = () => {
    if (!audio) return;
    $(".np-at").textContent = R.clock(audio.currentTime); $(".np-len").textContent = R.clock(audio.duration);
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
    audio.src = R.audioUrl(reciter, surah); failed = false; sound();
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
  $(".np-prev").addEventListener("click", () => go(R.step(surah, -1)));
  $(".np-next").addEventListener("click", () => go(R.step(surah, 1)));
  pick.addEventListener("change", () => { go(+pick.value); if (!notch.matches(":hover")) later(); });
  for (const b of panel.querySelectorAll<HTMLButtonElement>("[data-r]")) b.addEventListener("click", () => {
    if (b.dataset.r === reciter) return;
    reciter = b.dataset.r!; keep(); go(surah);
  });
  seek.addEventListener("input", () => { seek.style.setProperty("--p", String(+seek.value / 1000)); if (audio && Number.isFinite(audio.duration)) audio.currentTime = (+seek.value / 1000) * audio.duration; });
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    ms.setActionHandler("play", play); ms.setActionHandler("pause", pause);
    ms.setActionHandler("previoustrack", () => go(R.step(surah, -1))); ms.setActionHandler("nexttrack", () => go(R.step(surah, 1)));
  }

  // Open and close: the notch itself grows (the page's CSS); the player fades in once it's there.
  const isOpen = () => "open" in notch.dataset;
  let shut = 0, soon = 0;
  const open = (focus = false) => {
    clearTimeout(shut); clearTimeout(soon);
    if (!isOpen()) {
      panel.hidden = false; void panel.offsetWidth;
      notch.dataset.open = ""; hit.setAttribute("aria-expanded", "true"); draw();
    }
    if (focus) pp.focus({ preventScroll: true });
  };
  const close = (refocus = false) => {
    clearTimeout(soon);
    if (!isOpen()) return;
    delete notch.dataset.open; hit.setAttribute("aria-expanded", "false");
    clearTimeout(shut); shut = window.setTimeout(() => { if (!isOpen()) panel.hidden = true; }, 400);
    if (refocus || panel.contains(document.activeElement)) hit.focus({ preventScroll: true });
  };
  // Leaving closes it after a moment, unless the visitor is choosing a surah (its list is open).
  const later = () => { clearTimeout(soon); soon = window.setTimeout(() => { if (document.activeElement !== pick) close(); }, 280); };
  const mouse = (e: PointerEvent) => e.pointerType === "mouse";
  notch.addEventListener("pointerenter", (e) => { if (mouse(e)) { clearTimeout(soon); soon = window.setTimeout(() => open(), 70); } });
  notch.addEventListener("pointerleave", (e) => { if (mouse(e)) later(); });
  hit.addEventListener("click", () => (isOpen() ? close(true) : open(true)));
  document.addEventListener("pointerdown", (e) => { if (!notch.contains(e.target as Node)) close(); });
  notch.addEventListener("keydown", (e) => { if (e.key === "Escape" && isOpen()) { e.stopPropagation(); close(true); } });
  notch.addEventListener("focusout", (e) => { const t = e.relatedTarget as Node | null; if (t && !notch.contains(t)) close(); });
  draw();
  // Fetched because the pointer arrived: open now if it's still there.
  if (notch.matches(":hover")) open();
  return { open };
}
