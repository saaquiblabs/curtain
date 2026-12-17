// The Apple menu's system items on the launch page's Mac (#69), made real (owner, 2026-12-11: "be
// authentic: every option we give works"; then "keep only Restart and Lock Screen", no password):
// - About This Mac: a small window with what the visitor's own browser can tell about their
//   computer (its system and version, Apple silicon or Intel, how many cores, the display). A row
//   the browser can't fill isn't shown; nothing is guessed, and nothing leaves the page. It can be
//   dragged by its top, as a window is.
// - Lock Screen: the wallpaper under a heavy blur and nothing else of the desktop (owner, #70 round
//   6: windows bled through), the date and a large clock, the Guest account drawn as Curtain's own
//   curtain, drawing shut and open again like an animated emoji; a click or any key opens it.
// - Restart: the Apple logo and a progress bar, then back to the desktop as it first was.
// Written for this page, after how macOS looks; no other site's or app's code.

type Mode = "lock" | "boot";
const sf = (n: string) => `<i class="sf" style="--i:url(/sf/${n}.svg)" aria-hidden="true"></i>`;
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
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (mem) rows.push(["Memory", mem >= 8 ? "8 GB or more" : `${mem} GB`]);
  rows.push(["Display", `${Math.round(screen.width * dpr)} × ${Math.round(screen.height * dpr)}${dpr >= 2 && mac ? " (Retina)" : ""}`]);
  if (platform) rows.push([mac ? "macOS" : "System", mac ? platform.replace(/^macOS ?/, "") || "macOS" : platform]);
  return { title: mac ? "Your Mac" : "Your computer", os: mac ? (NAMES[major] ? `macOS ${NAMES[major]}` : "macOS") : platform, rows };
}

export function system(mac: HTMLElement, opts: { restarted?: () => void }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  // --- About This Mac ---
  const about = document.createElement("section");
  about.className = "about"; about.hidden = true; about.setAttribute("role", "dialog"); about.setAttribute("aria-label", "About This Mac");
  mac.append(about);
  // It keeps where it was dragged to while the page is open (owner, #68: it always came back in the
  // middle), and goes as a macOS window does: the close button shrinks and fades it.
  about.tabIndex = -1;
  let busy = false;
  const closeAbout = async () => {
    if (about.hidden || busy) return;
    busy = true;
    if (!still.matches) await about.animate([{ opacity: 1, scale: "1" }, { opacity: 0, scale: ".9" }], { duration: 190, easing: "cubic-bezier(.4,0,1,1)" }).finished.catch(() => {});
    about.hidden = true; busy = false;
  };
  const openAbout = async () => {
    const a = await aboutRows();
    // the Mac in the picture shows the desktop's own wallpaper, as About This Mac shows yours
    const wp = mac.querySelector<HTMLImageElement>(".wp.on")?.currentSrc.replace(/[()"']/g, "") ?? "";
    about.innerHTML = `<header class="ab-bar"><span class="lights"><button type="button" class="l-close" aria-label="Close"></button><i class="l-off"></i><i class="l-off"></i></span></header>
<div class="ab-body"><span class="ab-pic" aria-hidden="true"><i class="ab-lid"><i class="ab-scr" style="${wp ? `background-image:url(${wp})` : ""}"></i><i class="ab-notch"></i></i><i class="ab-base"><i></i></i></span><h2>${esc(a.title)}</h2><p class="ab-os">${esc(a.os)}</p>
<dl>${a.rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
<p class="ab-note">Read from your browser on this page. Nothing is sent anywhere.</p></div>`;
    about.querySelector(".l-close")!.addEventListener("click", () => void closeAbout());
    about.hidden = false;
    // the window takes focus, not its close button, so the button's × shows only under the pointer
    about.focus({ preventScroll: true });
  };
  about.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); void closeAbout(); } });

  // The genie (owner, #68), as macOS minimises a window into the Dock: the window is cut into thin
  // strips, and each strip is drawn narrower and nearer the icon the lower it is, so its sides bend
  // into a funnel whose neck is the icon; then it slides down the funnel and is gone inside the
  // icon. Opening runs it backwards, out of the icon. A copy of the window does the moving (without
  // its frosted backdrop, which thirty-odd layers couldn't afford); the window itself waits hidden.
  const genie = (icon: HTMLElement, opening: boolean) => new Promise<void>((done) => {
    const m = mac.getBoundingClientRect(), k = m.width / mac.offsetWidth || 1;
    const r = about.getBoundingClientRect(), ic = icon.getBoundingClientRect();
    const W = r.width / k, H = r.height / k, N = Math.max(48, Math.round(H / 4)), h = H / N;
    const cx = (ic.left + ic.width / 2 - r.left) / k, iw = (ic.width * 0.7) / k;
    const ty = Math.max(H * 0.6, (ic.top + ic.height * 0.2 - r.top) / k);
    const box = document.createElement("div");
    box.className = "genie"; box.setAttribute("aria-hidden", "true"); box.inert = true;
    box.style.cssText = `position:absolute;z-index:60;pointer-events:none;left:${(r.left - m.left) / k}px;top:${(r.top - m.top) / k}px;width:${W}px;height:${H}px`;
    const strips: HTMLElement[] = [];
    for (let j = 0; j < N; j++) {
      const st = document.createElement("div");
      st.style.cssText = `position:absolute;left:0;top:${j * h}px;width:${W}px;height:${h + 0.6}px;overflow:hidden;transform-origin:50% 50%;will-change:transform`;
      const c = about.cloneNode(true) as HTMLElement;
      c.removeAttribute("hidden"); c.removeAttribute("role"); c.removeAttribute("aria-label");
      c.style.cssText = `position:absolute;left:0;top:${-j * h}px;width:${W}px;margin:0;translate:none;animation:none;-webkit-backdrop-filter:none;backdrop-filter:none;box-shadow:none;background:light-dark(#F4F4F6,#2B2B31)`;
      st.append(c); box.append(st); strips.push(st);
    }
    mac.append(box);
    about.style.visibility = "hidden";
    const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const draw = (t: number) => {
      const bend = smooth(t / 0.45), fall = Math.pow(Math.max(0, Math.min(1, (t - 0.18) / 0.82)), 1.7);
      for (let j = 0; j < N; j++) {
        const y0 = (j + 0.5) * h, y = y0 + fall * ty;
        const f = smooth(y / ty) * bend, w = W + (iw - W) * f, x = W / 2 + (cx - W / 2) * f;
        const st = strips[j];
        st.style.transform = `translate(${x - W / 2}px, ${y - y0}px) scaleX(${w / W})`;
        st.style.opacity = y > ty + h ? "0" : "1";
      }
    };
    const dur = opening ? 560 : 620, t0 = performance.now();
    const tick = (now: number) => {
      const u = Math.min(1, (now - t0) / dur), t = opening ? 1 - u : u;
      draw(t);
      if (u < 1) return void requestAnimationFrame(tick);
      box.remove(); about.style.visibility = ""; done();
    };
    draw(opening ? 1 : 0);
    requestAnimationFrame(tick);
  });
  /** Finder in the Dock: About This Mac out of its icon, or back into it. */
  const toggleAbout = async (icon: HTMLElement) => {
    if (busy) return;
    busy = true;
    try {
      if (!about.hidden) {
        if (!still.matches) await genie(icon, false);
        about.hidden = true;
      } else {
        await openAbout();
        if (!still.matches) await genie(icon, true);
      }
    } finally { busy = false; }
  };
  // Dragged by its top (anywhere but the close button), kept under the menu bar and on the desktop.
  about.addEventListener("pointerdown", (e) => {
    const t = e.target as Element;
    if (!t.closest(".ab-bar") || t.closest("button")) return;
    const d = mac.getBoundingClientRect(), r = about.getBoundingClientRect();
    const x0 = parseFloat(about.style.getPropertyValue("--ax")) || 0, y0 = parseFloat(about.style.getPropertyValue("--ay")) || 0;
    const sx = e.clientX, sy = e.clientY;
    const lim = { l: d.left - r.left + x0 - r.width + 80, r: d.right - r.right + x0 + r.width - 80, t: d.top - r.top + y0 + 30, b: d.bottom - r.top + y0 - 60 };
    e.preventDefault(); // no text selection or native drag taking the gesture over
    const bar = t.closest<HTMLElement>(".ab-bar")!;
    bar.setPointerCapture(e.pointerId);
    const move = (ev: PointerEvent) => {
      const x = Math.max(lim.l, Math.min(lim.r, x0 + ev.clientX - sx)), y = Math.max(lim.t, Math.min(lim.b, y0 + ev.clientY - sy));
      about.style.setProperty("--ax", `${x}px`); about.style.setProperty("--ay", `${y}px`);
    };
    const up = () => bar.removeEventListener("pointermove", move);
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up, { once: true }); bar.addEventListener("pointercancel", up, { once: true });
  });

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
<div class="lk-scene"><div class="lk-top"><p class="lk-day"></p><p class="lk-time"></p></div>
<button type="button" class="lk-user"><span class="lk-cur" aria-hidden="true"><i class="lk-win"></i><i class="lk-d l"></i><i class="lk-d r"></i><i class="lk-rod"></i></span><b>Guest</b>
<small>Click or press any key to open</small></button></div>`;
      time(); clock = window.setInterval(time, 10_000);
      const btn = sys.querySelector<HTMLButtonElement>(".lk-user")!;
      setTimeout(() => btn.focus({ preventScroll: true }), still.matches ? 0 : 350);
    } else if (m === "boot") {
      sys.removeAttribute("role");
      sys.innerHTML = `<span class="bt-logo">${sf("apple.logo")}</span><span class="bt-bar"><i></i></span>`;
    } else {
      sys.removeAttribute("role"); sys.innerHTML = "";
    }
  };
  const boot = () => {
    set("boot");
    setTimeout(() => { if (mode !== "boot") return; opts.restarted?.(); set(null); }, still.matches ? 300 : 2600);
  };
  // the lock screen opens on a click anywhere or any key (no password: owner, 2026-12-11); a short
  // grace stops the click that chose Lock Screen from opening it straight away
  let since = 0;
  const unlock = (e: Event) => { if (mode !== "lock" || performance.now() - since < 400) return; e.preventDefault(); set(null); };
  sys.addEventListener("pointerdown", unlock);
  // the lock screen leans a little toward the pointer (src/styles/mac/system.css: --rx, --ry, each -1 to 1)
  sys.addEventListener("pointermove", (e) => {
    if (mode !== "lock" || still.matches) return;
    const r = sys.getBoundingClientRect();
    sys.style.setProperty("--ry", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    sys.style.setProperty("--rx", (1 - ((e.clientY - r.top) / r.height) * 2).toFixed(3));
  });
  addEventListener("keydown", (e) => { if (mode === "lock" && !e.metaKey && !e.ctrlKey) unlock(e); });

  return {
    about: openAbout,
    toggleAbout,
    lock: () => { since = performance.now(); set("lock"); },
    restart: boot,
  };
}
