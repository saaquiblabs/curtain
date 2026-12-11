// The Apple menu's system items on the launch page's Mac (#69), made real (owner, 2026-12-11: "be
// authentic: every option we give works, or it's greyed out"):
// - About This Mac: a small window with what the visitor's own browser can tell about their
//   computer (its system and version, Apple silicon or Intel, how many cores, the display). A row
//   the browser can't fill isn't shown; nothing is guessed, and nothing leaves the page.
// - Lock Screen: the wallpaper softened, the date and a large clock, a Guest account and a
//   password field; Return (any password) or the arrow unlocks it.
// - Sleep: the screen goes black; a key or a click wakes it to the lock screen.
// - Shut Down: black; a key or a click starts it up again: the Apple logo and a progress bar, then
//   the lock screen. Restart: the same start-up, then straight back to the desktop.
// Written for this page, after how macOS looks; no other site's or app's code.

type Mode = "lock" | "sleep" | "off" | "boot";
const sf = (n: string) => `<i class="sf" style="--i:url(/sf/${n}.webp)" aria-hidden="true"></i>`;
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** What the browser tells about this computer, as About This Mac's rows. Only what it really says. */
export async function aboutRows(): Promise<{ title: string; os: string; rows: [string, string][] }> {
  const ua = navigator.userAgent;
  type UAData = { platform?: string; getHighEntropyValues?: (h: string[]) => Promise<{ platformVersion?: string; architecture?: string; bitness?: string }> };
  const uad = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
  let platform = uad?.platform || (/Mac OS X|Macintosh/.test(ua) ? "macOS" : /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Linux/.test(ua) ? "Linux" : "");
  let version = "", arch = "";
  try { const h = await uad?.getHighEntropyValues?.(["platformVersion", "architecture"]); version = h?.platformVersion ?? ""; arch = h?.architecture ?? ""; } catch { /* not told */ }
  const mac = platform === "macOS";
  const NAMES: Record<number, string> = { 27: "Golden Gate", 26: "Tahoe", 15: "Sequoia", 14: "Sonoma", 13: "Ventura", 12: "Monterey", 11: "Big Sur" };
  const major = parseInt(version, 10);
  if (mac) platform = `macOS${NAMES[major] ? ` ${NAMES[major]}` : ""}${version ? ` ${version.replace(/\.0$/, "")}` : ""}`;
  const rows: [string, string][] = [];
  const cores = navigator.hardwareConcurrency;
  const chip = arch === "arm" ? (mac ? "Apple silicon" : "ARM") : arch === "x86" ? (mac ? "Intel" : "x86") : "";
  if (chip || cores) rows.push(["Chip", [chip, cores ? `${cores} cores` : ""].filter(Boolean).join(", ")]);
  const dpr = devicePixelRatio || 1;
  rows.push(["Display", `${Math.round(screen.width * dpr)} × ${Math.round(screen.height * dpr)}${dpr >= 2 && mac ? " (Retina)" : ""}`]);
  if (platform) rows.push([mac ? "macOS" : "System", mac ? platform.replace(/^macOS ?/, "") || "macOS" : platform]);
  return { title: mac ? "Your Mac" : "Your computer", os: mac ? (NAMES[major] ? `macOS ${NAMES[major]}` : "macOS") : platform, rows };
}

export function system(mac: HTMLElement, opts: { onWake?: () => void; restarted?: () => void }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // --- About This Mac ---
  const about = document.createElement("section");
  about.className = "about"; about.hidden = true; about.setAttribute("role", "dialog"); about.setAttribute("aria-label", "About This Mac");
  mac.append(about);
  const closeAbout = () => { about.hidden = true; };
  const openAbout = async () => {
    const a = await aboutRows();
    about.innerHTML = `<header class="ab-bar"><span class="lights"><button type="button" class="l-close" aria-label="Close"></button><i class="l-off"></i><i class="l-off"></i></span></header>
<div class="ab-body"><span class="ab-pic">${sf("laptopcomputer")}</span><h2>${esc(a.title)}</h2><p class="ab-os">${esc(a.os)}</p>
<dl>${a.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<p class="ab-note">Read from your browser on this page. Nothing is sent anywhere.</p></div>`;
    about.querySelector(".l-close")!.addEventListener("click", closeAbout);
    about.hidden = false;
    about.querySelector<HTMLElement>(".l-close")!.focus({ preventScroll: true });
  };
  about.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); closeAbout(); } });

  // --- the screen: lock, sleep, off, starting up ---
  const sys = document.createElement("div");
  sys.className = "sys"; sys.hidden = true;
  mac.append(sys);
  let mode: Mode | null = null, clock = 0;
  const time = () => {
    const d = new Date();
    const t = sys.querySelector(".lk-time"), day = sys.querySelector(".lk-day");
    if (t) t.textContent = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M$/i, "");
    if (day) day.textContent = d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
  };
  const set = (m: Mode | null) => {
    mode = m; clearInterval(clock);
    mac.toggleAttribute("data-asleep", !!m);
    if (!m) { sys.classList.add("gone"); setTimeout(() => { if (!mode) { sys.hidden = true; sys.className = "sys"; sys.innerHTML = ""; } }, still.matches ? 0 : 450); return; }
    sys.hidden = false; sys.className = `sys sys-${m}`;
    if (m === "lock") {
      const wp = mac.querySelector<HTMLImageElement>(".wp.on.top") ?? mac.querySelector<HTMLImageElement>(".wp.on");
      sys.setAttribute("role", "dialog"); sys.setAttribute("aria-label", "Lock Screen");
      sys.innerHTML = `${wp ? `<img class="lk-wp" src="${esc(wp.currentSrc || wp.src)}" alt="" style="object-position:${esc(wp.style.objectPosition || "50% 50%")}">` : ""}
<div class="lk-top"><p class="lk-day"></p><p class="lk-time"></p></div>
<form class="lk-user"><img src="/icon-64.webp" alt="" width="64" height="64"><b>Guest</b>
<label class="lk-pw"><span class="sr">Password</span><input type="password" placeholder="Enter Password" autocomplete="off"><button type="submit" aria-label="Unlock">${sf("chevron.right")}</button></label>
<small>Any password opens this Mac.</small></form>`;
      time(); clock = window.setInterval(time, 10_000);
      const form = sys.querySelector("form")!, pw = sys.querySelector<HTMLInputElement>("input")!;
      form.addEventListener("submit", (e) => { e.preventDefault(); set(null); opts.onWake?.(); });
      setTimeout(() => pw.focus({ preventScroll: true }), still.matches ? 0 : 350);
    } else if (m === "boot") {
      sys.removeAttribute("role");
      sys.innerHTML = `<span class="bt-logo">${sf("apple.logo")}</span><span class="bt-bar"><i></i></span>`;
    } else {
      sys.removeAttribute("role"); sys.innerHTML = `<span class="sr">${m === "sleep" ? "Asleep" : "Shut down"}. Press any key to ${m === "sleep" ? "wake" : "start"} it.</span>`;
    }
  };
  const boot = (then: "lock" | "desktop") => {
    set("boot");
    setTimeout(() => { if (mode !== "boot") return; if (then === "lock") set("lock"); else { opts.restarted?.(); set(null); } }, still.matches ? 300 : 2600);
  };
  // a key or a click wakes it (from sleep, to the lock screen) or starts it (from off)
  const nudge = (e: Event) => {
    if (mode === "sleep") { e.preventDefault(); set("lock"); }
    else if (mode === "off") { e.preventDefault(); boot("lock"); }
  };
  sys.addEventListener("pointerdown", nudge);
  addEventListener("keydown", (e) => { if (mode === "sleep" || mode === "off") nudge(e); });

  return {
    about: openAbout,
    lock: () => set("lock"),
    sleep: () => set("sleep"),
    shutDown: () => set("off"),
    restart: () => boot("desktop"),
  };
}
