// The menu bar's Control Center (#69), cut to what works on this page (owner, 2026-12-11: every
// control works or isn't there): the connection (read from the browser), Dark Mode (the page's own
// look, the same as the moon), what's playing (opens the notch) and the wallpaper. Loaded on the
// first click of its icon (src/desktop.ts), so the page doesn't carry it until then.
export interface Deps {
  dark(): boolean; setLook(dark: boolean): void; wired(): boolean;
  wallpaperName(): string; nextWallpaper(): void; openNotch(): void;
}

const icon = (n: string) => `<span class="cc-ic"><i class="sf" style="--i:url(/sf/${n}.webp)" aria-hidden="true"></i></span>`;

export function mount(mac: HTMLElement, btn: HTMLButtonElement, d: Deps) {
  const cc = document.createElement("section");
  cc.className = "cc"; cc.hidden = true; cc.setAttribute("role", "dialog"); cc.setAttribute("aria-label", "Control Center");
  cc.innerHTML = `<div class="cc-grid">
<div class="cc-t cc-net">${icon("wifi")}<b>Wi-Fi</b><small></small></div>
<button type="button" class="cc-t cc-dark" aria-pressed="false">${icon("moon.fill")}<b>Dark Mode</b><small></small></button>
<button type="button" class="cc-t cc-wide cc-play">${icon("book.closed.fill")}<b>Quran</b><small></small></button>
<button type="button" class="cc-t cc-wide cc-wp">${icon("photo")}<b>Wallpaper</b><small></small></button></div>`;
  mac.append(cc);
  const q = <T extends Element = HTMLElement>(s: string) => cc.querySelector<T>(s)!;
  const draw = () => {
    const dark = d.dark(), on = navigator.onLine, darkBtn = q(".cc-dark"), n = q(".cc-net");
    darkBtn.setAttribute("aria-pressed", String(dark)); q(".cc-dark small").textContent = dark ? "On" : "Off";
    n.classList.toggle("cc-on", on);
    q(".cc-net small").textContent = on ? (d.wired() ? "Ethernet" : "Connected") : "Offline";
    q(".cc-play small").textContent = `${mac.querySelector(".n-now")?.textContent ?? ""} · open the player`;
    q(".cc-wp small").textContent = `${d.wallpaperName()} · show the next one`;
  };
  // A second click closes it: whether it was open is read on pointerdown, before anything else runs
  let wasOpen = false;
  const open = (on: boolean) => { cc.hidden = !on; btn.setAttribute("aria-expanded", String(on)); if (on) draw(); };
  btn.addEventListener("pointerdown", () => { wasOpen = !cc.hidden; });
  btn.addEventListener("click", () => { const was = wasOpen || !cc.hidden; wasOpen = false; open(!was); });
  q(".cc-dark").addEventListener("click", () => { d.setLook(!d.dark()); setTimeout(draw, 60); });
  q(".cc-play").addEventListener("click", () => { open(false); d.openNotch(); });
  q(".cc-wp").addEventListener("click", () => { d.nextWallpaper(); setTimeout(draw, 400); });
  document.addEventListener("pointerdown", (e) => { const t = e.target as Node; if (!cc.hidden && !cc.contains(t) && !btn.contains(t)) open(false); }, true);
  cc.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); open(false); btn.focus({ preventScroll: true }); } });
  return { open };
}
