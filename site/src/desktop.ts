// The Mac on the first screen (#69): its menu bar's menus, the Curtain window, the Dock, the
// wallpapers, the look and the clock. Written for this page. Curtain's own menu is src/playmenu.ts;
// index.astro wires the two together.
//
// Menus behave as macOS's: click a title to open it, then slide along the bar to switch; arrows,
// Return and Esc work from the keyboard; a click anywhere else closes. Items are buttons or links
// (role=menuitem), checkmarks are menuitemradio.

import { WALLPAPERS, after, srcset } from "./wallpapers.mjs";
import { magnify } from "./dock.mjs";

export type Item = "-" | {
  label: string;
  key?: string;
  href?: string;
  /** opens in a new tab */
  away?: boolean;
  run?: () => void;
  off?: boolean;
  checked?: () => boolean;
  sub?: () => Item[];
  /** an SF Symbol beside it, as Tahoe draws some */
  icon?: string;
  /** a grey pill at the end, as App Store's "1 update" */
  badge?: string;
};

const WP_KEY = "curtain-wallpaper";
const wpOf = (id: string | undefined) => WALLPAPERS.find((w) => w.id === id);

interface Theme { readonly dark: boolean; system: MediaQueryList }
const theme = () => (window as unknown as { curtainTheme?: Theme }).curtainTheme;

export interface Desktop {
  wallpaper(id: string): void;
  nextWallpaper(): void;
  showWindow(): void;
}

export function desktop(mac: HTMLElement, opts: { repo: string; brew: string; openMenu: () => void; openNotch?: () => void }): Desktop {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => mac.querySelector<T>(sel)!;
  const win = $(".win"), dock = $(".dock"), notif = $(".notif");

  // --- the wallpaper (src/wallpapers.mjs). It changes by itself at random, every 10 to 30 s, to
  // another at random, each time with a different transition (owner, 2026-12-11), so a visitor sees
  // at once that this Mac is alive. Not with Reduce Motion, not while the Mac is off screen, the tab
  // hidden, a menu or the player open. Only the first is loaded with the page; the next is fetched
  // when its turn comes and shown once it has decoded. A wallpaper the visitor picks (View ›
  // Wallpaper, or the Dock) stays: it's kept between visits and ends the cycle.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const wps = [...mac.querySelectorAll<HTMLImageElement>(".wallpaper .wp")];
  let picked = false, seen = true, turn = 0, lastKind = -1;
  // The transitions: the new picture over the old, by opacity, transform, a clip or a mask only (the
  // compositor's work, or one cheap layer's), 1.4–1.9 s, eased as macOS eases.
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const KINDS: (() => [Keyframe[], number])[] = [
    () => [[{ opacity: 0 }, { opacity: 1 }], 1700], // dissolve
    () => [[{ opacity: 0, transform: "scale(1.08)" }, { opacity: 1, transform: "scale(1)" }], 1900], // bloom: settles in
    () => { const x = rnd(15, 85).toFixed(0), y = rnd(20, 80).toFixed(0); // iris, from anywhere
      return [[{ clipPath: `circle(0% at ${x}% ${y}%)` }, { clipPath: `circle(150% at ${x}% ${y}%)` }], 1500]; },
    () => { const d = [["90deg", "100% 0", "0% 0"], ["270deg", "0% 0", "100% 0"], ["180deg", "0 100%", "0 0%"]][Math.floor(rnd(0, 3))]; // soft wipe
      const m = `linear-gradient(${d[0]},#000 40%,transparent 60%)`;
      const f = (pos: string) => ({ maskImage: m, webkitMaskImage: m, maskSize: "300% 300%", webkitMaskSize: "300% 300%", maskPosition: pos, webkitMaskPosition: pos }) as Keyframe;
      return [[f(d[1]), f(d[2])], 1600]; },
    () => { const from = Math.random() < 0.5 ? -4 : 4; // drift in from one side
      return [[{ opacity: 0, transform: `translateX(${from}%) scale(1.04)` }, { opacity: 1, transform: "translateX(0) scale(1.04)", offset: 0.7 }, { opacity: 1, transform: "none" }], 1900]; },
  ];
  const show = (id: string) => {
    const w = wpOf(id);
    if (!w || mac.dataset.wp === id) { turn++; return; } // also drops one still loading
    const n = ++turn, has = (c: string) => wps.find((l) => l.classList.contains(c));
    const front = has("top") ?? has("on")!, back = wps.find((l) => l !== front)!;
    back.getAnimations().forEach((x) => x.cancel());
    back.classList.remove("on", "top");
    back.sizes = "100vw"; back.srcset = srcset(w.id); back.src = `/wallpapers/${w.id}-1440.avif`; back.style.objectPosition = w.at;
    back.decode().catch(() => {}).then(() => {
      if (n !== turn) return; // a later pick won
      // the new one comes in on top; the old one goes only once it's covered
      front.classList.remove("top"); back.classList.add("top", "on");
      mac.dataset.wp = w.id; mac.dataset.ink = w.ink; mac.style.setProperty("--shade", String(w.shade));
      if (still.matches) { front.classList.remove("on"); return; }
      let k = Math.floor(rnd(0, KINDS.length)); if (k === lastKind) k = (k + 1) % KINDS.length; lastKind = k;
      const [frames, ms] = KINDS[k]();
      back.animate(frames, { duration: ms, easing: "cubic-bezier(.45,0,.2,1)" }).finished
        .then(() => { if (n === turn) front.classList.remove("on"); }, () => {});
    });
  };
  const wallpaper = (id: string) => {
    picked = true; show(id);
    try { localStorage.setItem(WP_KEY, id); } catch { /* this visit only */ }
  };
  const nextWallpaper = () => wallpaper(after(mac.dataset.wp!));
  try { const kept = localStorage.getItem(WP_KEY); if (wpOf(kept ?? undefined) && kept !== mac.dataset.wp) { picked = true; show(kept!); } } catch { /* default */ }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(mac);
  const cycle = () => {
    const busy = still.matches || !seen || "shut" in mac.dataset || "asleep" in mac.dataset || document.hidden || mac.dataset.menu || mac.querySelector(".mmenu,.notch[data-open]");
    if (picked) return;
    if (!busy) show(after(mac.dataset.wp!));
    setTimeout(cycle, busy ? 5000 : rnd(10_000, 30_000));
  };
  setTimeout(cycle, rnd(10_000, 30_000));

  // --- scrolling on: the glass drapes close over the Mac as its run scrolls by (index.astro holds
  // the Mac still while they do), so the desktop is put away before the page carries on. Where the
  // browser has scroll-driven animations the page's CSS moves them (src/components/Mac.astro), off
  // the main thread; here we only note when they've closed (data-shut: they catch clicks, and the
  // wallpaper stops changing). Elsewhere (Firefox) this sets the same eased values each frame, on
  // the drapes themselves, never on the whole Mac, so nothing else is restyled as you scroll.
  const run = mac.parentElement?.classList.contains("mac-run") ? mac.parentElement : null;
  const byCss = CSS.supports("animation-timeline: view()");
  const [shut, shL, shR, shName, shFloor, shRail] = [".shut", ".sh-l", ".sh-r", ".sh-name", ".sh-floor", ".sh-rail"].map((q) => $(q));
  const [frL, frR] = [...mac.querySelectorAll<HTMLElement>(".sh-frost")];
  // The frost: the desktop as it is now, painted small and blurred (the wallpaper, then the window,
  // the notification, the Dock and the notch as their own soft shapes), so the glass has something
  // to blur without blurring live. Painted as the run starts, so it's today's wallpaper.
  let frostUrl = "";
  const frost = () => {
    const W = 360, m = mac.getBoundingClientRect(), H = Math.round((W * m.height) / m.width), k = W / m.width;
    const c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d");
    if (!g || !m.width) return;
    g.fillStyle = "#2A3049"; g.fillRect(0, 0, W, H);
    const wp = $<HTMLImageElement>(".wp.on");
    if (wp.complete && wp.naturalWidth) {
      const s = Math.max(W / wp.naturalWidth, H / wp.naturalHeight), w = wp.naturalWidth * s, h = wp.naturalHeight * s;
      const [px, py] = getComputedStyle(wp).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
      try { g.drawImage(wp, (W - w) * (px || 0.5), (H - h) * (Number.isFinite(py) ? py : 0.5), w, h); } catch { /* the plain dusk */ }
    }
    for (const q of [".win", ".notif", ".dock", ".notch"]) {
      const e = mac.querySelector<HTMLElement>(q);
      if (!e || e.offsetParent === null) continue;
      const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      if (cs.visibility === "hidden" || +cs.opacity === 0) continue;
      g.fillStyle = cs.backgroundColor; g.beginPath();
      g.roundRect((r.left - m.left) * k, (r.top - m.top) * k, r.width * k, r.height * k, (parseFloat(cs.borderBottomLeftRadius) || 0) * k); g.fill();
    }
    // blur last, over the whole picture (a canvas filter on drawImage would blur each piece apart)
    const out = Object.assign(document.createElement("canvas"), { width: W, height: H }), o = out.getContext("2d")!;
    o.filter = "blur(10px) saturate(1.5) brightness(.86)"; o.drawImage(c, 0, 0);
    out.toBlob((blob) => {
      if (!blob) return;
      if (frostUrl) URL.revokeObjectURL(frostUrl);
      frostUrl = URL.createObjectURL(blob); mac.style.setProperty("--frost", `url(${frostUrl})`);
    });
  };
  const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
  const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  // Curtain's menu turning the MacBook off closes the big glass drapes over it: paint the frost first
  new MutationObserver(() => { if (mac.dataset.state === "off") frost(); }).observe(mac, { attributes: true, attributeFilter: ["data-state"] });
  let shutRaf = 0, wasShut = false, wasIn = false;
  const shutTo = () => {
    shutRaf = 0;
    const r = run!.getBoundingClientRect(), span = r.height - mac.offsetHeight;
    const p = span > 0 ? clamp01(-r.top / span) : 0;
    if (p > 0.4 !== wasShut) { wasShut = !wasShut; mac.toggleAttribute("data-shut", wasShut); }
    if (p > 0.001 !== wasIn) { wasIn = !wasIn; shut.toggleAttribute("data-on", wasIn); if (wasIn && !still.matches) frost(); }
    if (byCss || still.matches) return;
    const d = inOut(clamp01((p - 0.02) / 0.38)), r0 = clamp01(p / 0.1);
    shRail.style.opacity = r0.toFixed(3); shRail.style.transform = `translateY(${(-14 * (1 - r0)).toFixed(1)}px)`;
    for (const w of shut.querySelectorAll<HTMLElement>(".sh-wand")) w.style.height = `${(16 + 28 * d).toFixed(1)}%`;
    shL.style.transform = `translateX(${(-102 * (1 - d)).toFixed(2)}%)`;
    shR.style.transform = `translateX(${(102 * (1 - d)).toFixed(2)}%)`;
    frL.style.transform = `translateX(${(51 * (1 - d)).toFixed(3)}%)`;
    frR.style.transform = `translateX(${(-51 * (1 - d)).toFixed(3)}%)`;
    const n = clamp01((p - 0.24) / 0.16);
    shName.style.opacity = n.toFixed(3); shName.style.transform = `translateY(${(16 * (1 - n)).toFixed(1)}px)`;
    const f0 = span > 0 ? clamp01(1 - 1.4 * mac.offsetHeight / span) : 0; // the run's last 1.4 Mac-heights (the floor's height), at scroll speed
    shFloor.style.transform = `translateY(${(100 * (1 - clamp01((p - f0) / (1 - f0 || 1)))).toFixed(2)}%)`;
  };
  if (run) {
    addEventListener("scroll", () => { if (!shutRaf) shutRaf = requestAnimationFrame(shutTo); }, { passive: true });
    addEventListener("resize", shutTo);
    shutTo();
  }

  // --- the look: the menu bar's moon (or sun) pulls the header's lamp, so it ripples from up there ---
  const lamp = () => document.querySelector<HTMLButtonElement>("[data-lamp]");
  const look = $<HTMLButtonElement>(".mb-look");
  const syncLook = () => {
    const dark = !!theme()?.dark;
    mac.toggleAttribute("data-dark", dark);
    look.setAttribute("aria-pressed", String(dark)); look.title = dark ? "Dark Mode is on: click for light" : "Dark Mode is off: click for dark";
  };
  const setLook = (dark: boolean) => { if (!!theme()?.dark !== dark) lamp()?.click(); setTimeout(syncLook, 30); };
  look.addEventListener("click", () => setLook(!theme()?.dark));
  theme()?.system.addEventListener("change", syncLook);
  new MutationObserver(syncLook).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  syncLook();

  // --- the Curtain window: drag by its title bar; close or minimise, and the Dock brings it back ---
  const bar = $(".win-bar");
  let x = 0, y = 0;
  bar.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("button") || matchMedia("(max-width:1000px)").matches) return;
    const sx = e.clientX - x, sy = e.clientY - y, d = mac.getBoundingClientRect(), w = win.getBoundingClientRect();
    // keep the title bar on the desktop, under the menu bar
    const lim = { l: d.left - w.left + x - w.width + 80, r: d.right - w.right + x + w.width - 80, t: d.top - w.top + y + 30, b: d.bottom - w.top + y - 120 };
    bar.setPointerCapture(e.pointerId); win.dataset.drag = "";
    const move = (ev: PointerEvent) => {
      x = Math.max(lim.l, Math.min(lim.r, ev.clientX - sx)); y = Math.max(lim.t, Math.min(lim.b, ev.clientY - sy));
      win.style.setProperty("--x", `${x}px`); win.style.setProperty("--y", `${y}px`);
    };
    const up = () => { delete win.dataset.drag; bar.removeEventListener("pointermove", move); };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up, { once: true }); bar.addEventListener("pointercancel", up, { once: true });
  });
  const curtainDock = $<HTMLButtonElement>("[data-dock=curtain]");
  const bounce = () => { curtainDock.classList.remove("bounce"); void curtainDock.offsetWidth; curtainDock.classList.add("bounce"); };
  // Close: the window goes; the Dock's icon opens it again.
  const hideWindow = () => { if (win.hidden) return; win.hidden = true; curtainDock.focus({ preventScroll: true }); };
  // Minimise: the genie pours it into the Dock's icon, and the icon pours it back out.
  let pouring = false;
  const minimise = async () => {
    if (win.hidden || pouring) return;
    curtainDock.focus({ preventScroll: true });
    if (still.matches) { win.hidden = true; win.dataset.min = ""; return; }
    pouring = true; win.dataset.genie = "";
    await genie(false);
    win.hidden = true; win.dataset.min = ""; delete win.dataset.genie; pouring = false;
  };
  const showWindow = async () => {
    if (!win.hidden || pouring) return;
    if ("min" in win.dataset && !still.matches) {
      pouring = true; win.dataset.genie = ""; win.hidden = false;
      await genie(true);
      delete win.dataset.genie; delete win.dataset.min; pouring = false;
      return;
    }
    delete win.dataset.min; win.hidden = false; bounce();
  };
  // The genie (src/genie.mjs): the window, cloned into horizontal slices, each slice moved and
  // squeezed to where the genie puts it, frame by frame; the window itself waits unseen.
  // Its maths is fetched the first time the window is minimised, or as the pointer nears a way to
  // do it, so the page doesn't carry it until then (#70: the page's 50 KB of JS).
  const SLICES = 48, POUR = 560;
  let maths: Promise<typeof import("./genie.mjs")> | undefined;
  const warm = () => (maths ??= import("./genie.mjs"));
  const genie = async (back: boolean) => { const { frame } = await warm(); return new Promise<void>((done) => {
    const d = mac.getBoundingClientRect(), wr = win.getBoundingClientRect(), ir = curtainDock.getBoundingClientRect();
    const W = { x: wr.left - d.left, y: wr.top - d.top, w: wr.width, h: wr.height };
    // Into the icon's middle, at its resting size: the Dock may be magnified under the pointer.
    const rest = curtainDock.querySelector("img")!.width * 0.8, cx = ir.left + ir.width / 2 - d.left, cy = ir.top + ir.height / 2 - d.top;
    const T = { x: cx - rest / 2, y: cy - rest / 2, w: rest, h: rest };
    const layer = document.createElement("div");
    layer.className = "genie"; layer.setAttribute("aria-hidden", "true"); layer.inert = true;
    const h = W.h / SLICES, slices: HTMLElement[] = [];
    for (let i = 0; i < SLICES; i++) {
      const s = document.createElement("div");
      Object.assign(s.style, { left: `${W.x}px`, top: `${W.y + i * h}px`, width: `${W.w}px`, height: `${h + 2}px` });
      const c = win.cloneNode(true) as HTMLElement;
      c.removeAttribute("hidden"); c.removeAttribute("data-genie"); c.removeAttribute("aria-labelledby");
      for (const el of [c, ...c.querySelectorAll("[id]")]) el.removeAttribute("id");
      Object.assign(c.style, { top: `${-i * h}px`, width: `${W.w}px`, height: `${W.h}px` });
      s.append(c); layer.append(s); slices.push(s);
    }
    mac.append(layer);
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / POUR), p = back ? 1 - t : t;
      frame(p, W, T, SLICES).forEach((r, i) => {
        // The slice's rectangle onto the parallelogram that follows its left edge and is as wide as
        // its wider end, then clipped to its true right edge: the trapezoid, exactly.
        const [l0, r0, l1, r1] = r.edges, wide = Math.max(r0 - l0, r1 - l1, 0.01), sx = wide / W.w;
        slices[i].style.transform = `matrix(${sx},0,${(l1 - l0) / h},${r.h / h},${l0 - W.x},${r.y - (W.y + i * h)})`;
        slices[i].style.clipPath = `polygon(0 0,${(r0 - l0) / sx}px 0,${(r1 - l1) / sx}px 100%,0 100%)`;
      });
      layer.style.opacity = String(p > 0.9 ? (1 - p) * 10 : 1);
      if (t < 1) requestAnimationFrame(step); else { layer.remove(); done(); }
    };
    requestAnimationFrame(step);
  }); };
  for (const el of [$(".l-min"), curtainDock]) el.addEventListener("pointerenter", warm, { once: true, passive: true });
  $(".l-close").addEventListener("click", hideWindow);
  $(".l-min").addEventListener("click", minimise);
  // Zoom: larger where it is (owner, 2026-12-11: it jumped away, and the lights with it). Its
  // top-left corner stays, so the green light stays under the pointer to zoom back; it moves only
  // as far as it must to fit on the desktop and above the Dock. Again, back to where it was. The
  // new frame is drawn at once and eased out of the old one, with a transform only.
  const zoomBtn = $<HTMLButtonElement>(".l-zoom");
  let unzoomed = { x: 0, y: 0 };
  const moveTo = (nx: number, ny: number) => { x = nx; y = ny; win.style.setProperty("--x", `${x}px`); win.style.setProperty("--y", `${y}px`); };
  const zoom = () => {
    const on = !("zoom" in win.dataset), a = win.getBoundingClientRect();
    win.dataset.drag = ""; requestAnimationFrame(() => requestAnimationFrame(() => delete win.dataset.drag)); // moves at once
    win.toggleAttribute("data-zoom", on); zoomBtn.setAttribute("aria-pressed", String(on));
    if (on) {
      unzoomed = { x, y };
      const d = mac.getBoundingClientRect(), b = win.getBoundingClientRect(), dock = $(".dock").getBoundingClientRect();
      const over = Math.max(0, b.right - (d.right - 16)), under = Math.max(0, b.bottom - (dock.top - 12));
      moveTo(x - Math.min(over, b.left - d.left - 16), y - Math.min(under, b.top - d.top - 50));
    } else moveTo(unzoomed.x, unzoomed.y);
    if (still.matches) return;
    const b = win.getBoundingClientRect();
    win.animate([
      { transformOrigin: "0 0", transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})` },
      { transformOrigin: "0 0", transform: "none" },
    ], { duration: 340, easing: "cubic-bezier(.2,.8,.2,1)" });
  };
  zoomBtn.addEventListener("click", zoom);
  bar.addEventListener("dblclick", (e) => { if (!(e.target as Element).closest("button")) zoom(); });
  // The Dock's icon: open, it minimises the window into itself; again, it pours it back out
  // (owner: one click each way, as Music opens and closes the player).
  curtainDock.addEventListener("click", () => (win.hidden ? showWindow() : minimise()));
  $(".nt-x").addEventListener("click", () => { notif.dataset.gone = ""; });

  // --- the Dock swells toward the pointer, as macOS's does (src/dock.mjs): every frame, each slot
  // takes the width it's given and the Dock moves so the icon under the pointer stays under it. It
  // eases in as the pointer arrives and out as it leaves (about a tenth of a second, as macOS);
  // the pointer is followed at once. With Reduce Motion, or a finger, it stays still.
  const slots = [...dock.children].filter((el): el is HTMLElement => el instanceof HTMLElement);
  const tile = () => parseFloat(getComputedStyle(mac).getPropertyValue("--tile")) || 57;
  let px = 0, amount = 0, want = 0, raf = 0;
  const swell = () => {
    raf = 0;
    amount += (want - amount) * 0.3;
    if (Math.abs(want - amount) < 0.004) amount = want;
    const shown = slots.filter((el) => el.offsetParent !== null), t = tile();
    const d = mac.getBoundingClientRect();
    const sl = shown.map((el) => el.classList.contains("dk-sep") ? { w: 13, grow: false } : { w: t, grow: true });
    const r = magnify({ slots: sl, gap: 4, x: px - d.left, amount, max: 76 / 57, reach: t * 2.6, screen: { left: 0, right: d.width }, pad: 7 });
    shown.forEach((el, i) => { if (sl[i].grow) { el.style.width = el.style.height = `${r.widths[i]}px`; } });
    // the flex box centres the Dock; nudge it from there to where magnify put it
    dock.style.setProperty("--dx", `${r.left - (d.width - r.width) / 2}px`);
    if (amount === 0) { shown.forEach((el) => { el.style.width = el.style.height = ""; }); dock.style.removeProperty("--dx"); return; }
    if (amount !== want) raf = requestAnimationFrame(swell);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(swell); };
  dock.addEventListener("pointermove", (e) => {
    if (still.matches || e.pointerType !== "mouse" || dragging) return;
    px = e.clientX; want = 1; kick();
  });
  dock.addEventListener("pointerleave", () => { want = 0; kick(); });

  // --- what the Dock's apps do here: each bounces as it opens, as on a Mac ---
  const bounceIt = (el: Element) => { el.classList.remove("bounce"); void (el as HTMLElement).offsetWidth; el.classList.add("bounce"); };
  const DOES: Record<string, () => void> = {
    photos: nextWallpaper,
    music: () => opts.openNotch?.(),
  };
  for (const el of dock.querySelectorAll<HTMLElement>(".dk")) {
    const id = el.dataset.dock!;
    if (id === "curtain" || id === "trash" || el instanceof HTMLAnchorElement) continue;
    el.addEventListener("click", () => { bounceIt(el); DOES[id]?.(); });
  }

  // --- the Trash: drag a desktop item into it, or select one and press ⌘⌫ (or Delete). It fills;
  // open it to put things back or empty it. Kept for this visit only.
  const trash = $<HTMLButtonElement>("[data-dock=trash]"), trashTip = trash.querySelector<HTMLElement>(".tip")!;
  const dis = [...mac.querySelectorAll<HTMLElement>(".di")];
  const binned: HTMLElement[] = [];
  let dragging = false;
  const syncTrash = () => {
    trash.toggleAttribute("data-full", binned.length > 0);
    trash.setAttribute("aria-label", binned.length ? `Trash, ${binned.length} item${binned.length > 1 ? "s" : ""}` : "Trash, empty");
    drawTrash();
  };
  const toTrash = (el: HTMLElement, fly = true) => {
    if (binned.includes(el)) return;
    const next = dis.find((d) => d !== el && !binned.includes(d) && !d.hasAttribute("data-gone"));
    const gone = () => { el.classList.remove("to-trash"); el.dataset.gone = ""; el.style.removeProperty("--x"); el.style.removeProperty("--y"); };
    binned.push(el);
    if (fly && !still.matches) {
      // it falls into the Trash: from where it is to the Trash's middle, shrinking
      const r = el.getBoundingClientRect(), t = trash.getBoundingClientRect();
      const x = parseFloat(el.style.getPropertyValue("--x")) || 0, y = parseFloat(el.style.getPropertyValue("--y")) || 0;
      el.style.setProperty("--x", `${x + t.left + t.width / 2 - (r.left + r.width / 2)}px`);
      el.style.setProperty("--y", `${y + t.top + t.height / 2 - (r.top + r.height / 2)}px`);
      el.classList.add("to-trash");
      setTimeout(gone, 270);
    } else gone();
    bounceIt(trash);
    if (document.activeElement === el) (next ?? trash).focus({ preventScroll: true });
    syncTrash();
  };
  const putBack = (el: HTMLElement) => {
    const i = binned.indexOf(el);
    if (i < 0) return;
    binned.splice(i, 1); delete el.dataset.gone;
    syncTrash();
  };
  const emptyTrash = () => { for (const el of binned.splice(0)) el.closest("li")!.remove(); syncTrash(); };

  // Pressing a desktop item selects it; dragging it moves it (anywhere on the desktop, or into the
  // Trash, which darkens under it); double-clicking opens it, as Return does.
  for (const el of dis) {
    el.addEventListener("click", (e) => { if (e.detail > 0) e.preventDefault(); }); // a click selects; Return (detail 0) opens
    el.addEventListener("dblclick", () => { if (el instanceof HTMLAnchorElement && el.href) location.href = el.href; });
    el.addEventListener("keydown", (e) => {
      if ((e.key === "Backspace" && (e.metaKey || e.ctrlKey)) || e.key === "Delete") { e.preventDefault(); toTrash(el); }
    });
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      el.focus({ preventScroll: true });
      const sx = e.clientX, sy = e.clientY;
      const x0 = parseFloat(el.style.getPropertyValue("--x")) || 0, y0 = parseFloat(el.style.getPropertyValue("--y")) || 0;
      let moved = false, over = false;
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 4) return;
        if (!moved) { moved = true; dragging = true; el.dataset.drag = ""; }
        el.style.setProperty("--x", `${x0 + dx}px`); el.style.setProperty("--y", `${y0 + dy}px`);
        const t = trash.getBoundingClientRect();
        over = trash.offsetParent !== null && ev.clientX > t.left - 8 && ev.clientX < t.right + 8 && ev.clientY > t.top - 14 && ev.clientY < t.bottom + 8;
        trash.toggleAttribute("data-over", over);
        trashTip.textContent = over ? "Move to Trash" : "Trash";
      };
      // followed on the window, so a fast drag that outruns the icon isn't lost
      const up = () => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up);
        if (!moved) return;
        delete el.dataset.drag; dragging = false; trash.removeAttribute("data-over"); trashTip.textContent = "Trash";
        // the click that ends a drag doesn't open anything
        const eat = (ev: Event) => ev.preventDefault();
        el.addEventListener("click", eat, { once: true, capture: true });
        setTimeout(() => el.removeEventListener("click", eat, { capture: true }), 0);
        if (over) toTrash(el);
        else {
          // keep it on the desktop: not under the menu bar, not off an edge
          const r = el.getBoundingClientRect(), d = mac.getBoundingClientRect();
          const fx = Math.max(d.left - r.left, Math.min(d.right - r.right, 0)), fy = Math.max(d.top + 40 - r.top, Math.min(d.bottom - r.bottom, 0));
          el.style.setProperty("--x", `${(parseFloat(el.style.getPropertyValue("--x")) || 0) + fx}px`);
          el.style.setProperty("--y", `${(parseFloat(el.style.getPropertyValue("--y")) || 0) + fy}px`);
        }
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up); addEventListener("pointercancel", up);
    });
  }

  // the desktop item last selected, for File › Move to Trash
  let picked_: HTMLElement | null = null;
  for (const el of dis) el.addEventListener("focus", () => { picked_ = el; });
  mac.addEventListener("pointerdown", (e) => { if (!(e.target as Element).closest(".di,.mmenu,.mb-m")) picked_ = null; });

  // The Trash window: what's in it, Put Back for the one selected, Empty.
  const tw = document.createElement("section");
  tw.className = "twin"; tw.hidden = true; tw.setAttribute("role", "dialog"); tw.setAttribute("aria-label", "Trash");
  tw.innerHTML = `<header class="win-bar"><span class="lights"><button type="button" class="l-close" aria-label="Close Trash"></button><i class="l-min" aria-hidden="true"></i><i class="l-zoom" aria-hidden="true"></i></span><span class="win-title" aria-hidden="true">Trash</span><span class="tw-tools"><button type="button" class="tw-back" disabled>Put Back</button><button type="button" class="tw-empty-btn" disabled>Empty</button></span></header><ul class="tw-list"></ul>`;
  mac.append(tw);
  const twList = tw.querySelector<HTMLElement>(".tw-list")!, twBack = tw.querySelector<HTMLButtonElement>(".tw-back")!, twEmpty = tw.querySelector<HTMLButtonElement>(".tw-empty-btn")!;
  let chosen: HTMLElement | null = null;
  function drawTrash() {
    if (chosen && !binned.includes(chosen)) chosen = null;
    twList.replaceChildren(...(binned.length ? binned.map((el) => {
      const li = document.createElement("li"), b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-pressed", String(el === chosen));
      b.append(el.querySelector("img")!.cloneNode(), Object.assign(document.createElement("span"), { textContent: el.querySelector("span")!.textContent }));
      b.addEventListener("click", () => { chosen = el; drawTrash(); twList.querySelectorAll("button")[binned.indexOf(el)]?.focus({ preventScroll: true }); });
      b.addEventListener("dblclick", () => putBack(el));
      li.append(b); return li;
    }) : [Object.assign(document.createElement("li"), { className: "tw-empty", textContent: "Trash is empty" })]));
    twBack.disabled = !chosen; twEmpty.disabled = !binned.length;
  }
  const openTrash = () => { tw.hidden = false; drawTrash(); (twList.querySelector("button") ?? tw.querySelector<HTMLElement>(".l-close"))!.focus({ preventScroll: true }); };
  const closeTrash = () => { if (tw.hidden) return; tw.hidden = true; trash.focus({ preventScroll: true }); };
  trash.addEventListener("click", () => (tw.hidden ? openTrash() : closeTrash()));
  tw.querySelector(".l-close")!.addEventListener("click", closeTrash);
  twBack.addEventListener("click", () => { if (chosen) putBack(chosen); });
  twEmpty.addEventListener("click", emptyTrash);
  tw.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); closeTrash(); } });
  // Right-click (or Control-click) the Trash: Open, Empty Trash
  trash.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    closeAll(false);
    const m = build([{ label: "Open", run: openTrash }, "-", { label: "Empty Trash", run: emptyTrash, off: !binned.length }], 0);
    layers.push(m);
    const r = trash.getBoundingClientRect();
    place(m, r.left + r.width / 2 - 60, r.top);
    m.style.top = `${r.top - mac.getBoundingClientRect().top - m.offsetHeight - 8}px`;
    items(m)[0]?.focus({ preventScroll: true });
  });
  syncTrash();

  // --- the clock: the visitor's own day and time, as macOS shows it ---
  const clock = () => {
    const d = new Date();
    $(".clock-d").textContent = d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
    $(".clock-t").textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  clock(); setInterval(clock, 15_000);

  // --- the battery and the connection: the visitor's own, where their browser says (owner,
  // 2026-12-11). Chrome and Edge give the battery (Battery Status API); Safari and Firefox don't,
  // so there it's a full battery with no number. Browsers that guard against fingerprinting (Brave,
  // Helium) answer "full and charging" on every laptop, which is also what a Mac with no battery
  // says; that answer is no answer, so it gets the plain battery too. Only Chrome says how it's
  // connected (Network Information API: Wi-Fi, cellular or a cable; never signal strength), so
  // elsewhere it's Wi-Fi, crossed out when the browser is offline. Bluetooth isn't shown: a page
  // can't read it without asking.
  const batt = $(".mb-batt .batt"), pct = $(".batt-pct"), net = $(".mb-net");
  const sfUrl = (n: string) => `url(/sf/${n}.webp)`;
  type Battery = EventTarget & { level: number; charging: boolean; chargingTime: number; dischargingTime: number };
  const nav = navigator as Navigator & { getBattery?: () => Promise<Battery>; connection?: EventTarget & { type?: string } };
  nav.getBattery?.().then((b) => {
    const draw = () => {
      const unknown = b.level === 1 && b.charging && b.chargingTime === 0 && b.dischargingTime === Infinity;
      pct.textContent = unknown ? "" : `${Math.round(b.level * 100)}%`;
      batt.style.setProperty("--lv", unknown ? "1" : b.level.toFixed(2));
      batt.toggleAttribute("data-charging", !unknown && b.charging);
    };
    draw();
    for (const ev of ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"]) b.addEventListener(ev, draw);
  }).catch(() => { /* a plain battery */ });
  const drawNet = () => {
    const type = nav.connection?.type;
    net.style.setProperty("--i", sfUrl(!navigator.onLine || type === "none" ? "wifi.slash" : type === "ethernet" ? "network" : type === "cellular" ? "antenna.radiowaves.left.and.right" : "wifi"));
  };
  drawNet();
  for (const ev of ["online", "offline"]) addEventListener(ev, drawNet);
  nav.connection?.addEventListener("change", drawNet);

  // Restart puts the desktop back as it was when the page opened, with a new wallpaper; the Apple
  // menu's system items are src/system.ts.
  const reset = () => { show(after(mac.dataset.wp!)); x = y = 0; win.style.removeProperty("--x"); win.style.removeProperty("--y"); delete win.dataset.min; delete win.dataset.zoom; zoomBtn.setAttribute("aria-pressed", "false"); win.hidden = false; };
  // Loaded on first use, so the page doesn't carry it until someone picks one.
  let sysP: Promise<ReturnType<typeof import("./system").system>> | undefined;
  const sysRun = (k: "about" | "lock" | "restart") => () =>
    void (sysP ??= import("./system").then((m) => m.system(mac, { restarted: reset }))).then((s) => s[k]());
  const sys = { about: sysRun("about"), lock: sysRun("lock"), restart: sysRun("restart") };

  // --- the menus ---
  const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ block: "start" });
  const copy = () => navigator.clipboard?.writeText(opts.brew).catch(() => {});
  const MENUS: Record<string, () => Item[]> = {
    // the real Apple menu (Tahoe), its items doing what they can on this Mac
    apple: () => [
      { label: "About This Mac", icon: "laptopcomputer", run: sys.about },
      "-",
      { label: "App Store…", icon: "arrow.down.circle", badge: "1 update", run: go("install") },
      "-",
      { label: "Recent Items", sub: () => [
        { label: "What’s New in Curtain", href: "/changelog" },
        { label: "Privacy", href: "/privacy" },
        { label: "Curtain on GitHub", href: opts.repo },
      ] },
      "-",
      { label: "Restart…", run: sys.restart },
      { label: "Lock Screen", key: "⌃⌘Q", run: sys.lock },
    ],
    finder: () => [
      { label: "About Finder", off: true },
      "-",
      { label: "Settings…", key: "⌘,", off: true },
      "-",
      { label: "Empty Trash…", key: "⇧⌘⌫", run: emptyTrash, off: !binned.length },
      "-",
      { label: "Hide Finder", key: "⌘H", off: true },
    ],
    file: () => [
      { label: "New Curtain Window", icon: "macwindow.badge.plus", key: "⌘N", run: showWindow },
      { label: "Close Window", icon: "xmark.square", key: "⌘W", run: hideWindow, off: !!win.hidden },
      "-",
      { label: "Get Info", icon: "info.circle", key: "⌘I", run: go("see") },
      "-",
      { label: "Move to Trash", icon: "trash", key: "⌘⌫", run: () => { if (picked_) toTrash(picked_); }, off: !picked_ || binned.includes(picked_) },
    ],
    edit: () => [
      { label: "Undo", icon: "arrow.uturn.backward", key: "⌘Z", off: true },
      "-",
      { label: "Copy Install Command", icon: "document.on.document", key: "⌘C", run: copy },
      { label: "Paste", icon: "document.on.clipboard", key: "⌘V", off: true },
      { label: "Select All", key: "⌘A", off: true },
    ],
    view: () => [
      { label: "Wallpaper", icon: "photo", sub: () => WALLPAPERS.map((w) => ({ label: w.name, checked: () => mac.dataset.wp === w.id, run: () => wallpaper(w.id) })) },
      { label: "About This Wallpaper", sub: () => { const w = wpOf(mac.dataset.wp)!; return [{ label: `${w.name}: ${w.place}`, off: true }, { label: w.credit, href: w.page, away: true }]; } },
      { label: "Appearance", sub: () => [
        { label: "Light", checked: () => !theme()?.dark, run: () => setLook(false) },
        { label: "Dark", checked: () => !!theme()?.dark, run: () => setLook(true) },
      ] },
    ],
    go: () => [
      { label: "One Key: ⌃⌥C", run: go("keys") },
      { label: "See the Menu", run: go("see") },
      { label: "Turn Off or Disconnect", run: go("which") },
      "-",
      { label: "Privacy", href: "/privacy" },
      { label: "What’s New", href: "/changelog" },
      "-",
      { label: "Install", run: go("install") },
      { label: "GitHub", href: opts.repo },
    ],
    window: () => [
      { label: "Minimise", icon: "minus.square", key: "⌘M", run: minimise, off: !!win.hidden },
      { label: "Zoom", run: () => zoomBtn.click(), off: !!win.hidden },
      { label: "Bring All to Front", run: showWindow },
      "-",
      { label: "Curtain", checked: () => !win.hidden, run: showWindow },
    ],
    help: () => [
      { label: "Curtain Help", icon: "questionmark.circle", href: `${opts.repo}#readme` },
      { label: "Report a Problem", icon: "exclamationmark.bubble", href: `${opts.repo}/issues` },
      { label: "Open Curtain’s Menu", run: opts.openMenu },
    ],
  };

  const titles = [...mac.querySelectorAll<HTMLButtonElement>(".mb-m")];
  let openAt: HTMLButtonElement | null = null;
  const layers: HTMLElement[] = [];

  const build = (items: Item[], depth: number): HTMLElement => {
    const m = document.createElement("div");
    m.className = "mmenu"; m.setAttribute("role", "menu"); m.dataset.depth = String(depth);
    // a menu with checkmarks leaves room for them in front of every item
    if (items.some((it) => it !== "-" && it.checked)) m.classList.add("mm-check");
    for (const it of items) {
      if (it === "-") { m.append(Object.assign(document.createElement("hr"), { role: "separator" })); continue; }
      const el = it.href && !it.off ? Object.assign(document.createElement("a"), { href: it.href }, it.away ? { target: "_blank", rel: "noopener" } : {}) : document.createElement("button");
      if (el instanceof HTMLButtonElement) el.type = "button";
      el.tabIndex = -1;
      el.setAttribute("role", it.checked ? "menuitemradio" : "menuitem");
      if (it.checked) el.setAttribute("aria-checked", String(it.checked()));
      if (it.off) el.setAttribute("aria-disabled", "true");
      if (it.sub) { el.setAttribute("aria-haspopup", "menu"); el.setAttribute("aria-expanded", "false"); }
      if (it.icon) el.append(Object.assign(document.createElement("i"), { className: "sf mi-ic", ariaHidden: "true" }));
      if (it.icon) (el.lastChild as HTMLElement).style.setProperty("--i", `url(/sf/${it.icon}.webp)`);
      el.append(Object.assign(document.createElement("span"), { className: "mi-t", textContent: it.label }));
      if (it.badge) el.append(Object.assign(document.createElement("b"), { className: "mi-badge", textContent: it.badge }));
      if (it.key) el.append(Object.assign(document.createElement("kbd"), { textContent: it.key }));
      el.addEventListener("click", (e) => {
        if (it.off) { e.preventDefault(); return; }
        if (it.sub) { openSub(el, it.sub(), depth); return; }
        closeAll(!it.href);
        it.run?.();
      });
      el.addEventListener("pointerenter", () => {
        el.focus({ preventScroll: true });
        // pointing at an item closes a deeper menu that isn't its own; a submenu opens on hover
        while (layers.length > depth + 1) layers.pop()!.remove();
        if (it.sub && !it.off) openSub(el, it.sub(), depth);
      });
      m.append(el);
    }
    return m;
  };
  const place = (m: HTMLElement, left: number, top: number) => {
    const d = mac.getBoundingClientRect();
    mac.append(m);
    m.style.left = `${Math.max(4, Math.min(d.width - m.offsetWidth - 4, left - d.left))}px`;
    m.style.top = `${top - d.top}px`;
  };
  const openSub = (from: HTMLElement, items: Item[], depth: number) => {
    if (from.getAttribute("aria-expanded") === "true" && layers[depth + 1]) return;
    while (layers.length > depth + 1) layers.pop()!.remove();
    const m = build(items, depth + 1), r = from.getBoundingClientRect();
    layers.push(m); from.setAttribute("aria-expanded", "true");
    place(m, r.right + 2, r.top - 5);
    const d = mac.getBoundingClientRect();
    if (r.right + 2 + m.offsetWidth > d.right) m.style.left = `${r.left - d.left - m.offsetWidth - 2}px`;
    return m;
  };
  const items = (m: HTMLElement) => [...m.querySelectorAll<HTMLElement>("[role^=menuitem]:not([aria-disabled=true])")];
  const open = (t: HTMLButtonElement, focusFirst = false) => {
    closeAll(false);
    openAt = t; t.setAttribute("aria-expanded", "true");
    const m = build(MENUS[t.dataset.m!](), 0), r = t.getBoundingClientRect();
    m.setAttribute("aria-label", t.getAttribute("aria-label") ?? t.textContent ?? "");
    layers.push(m);
    place(m, r.left, mac.getBoundingClientRect().top + mac.querySelector<HTMLElement>(".mbar")!.offsetHeight + 1);
    if (focusFirst) items(m)[0]?.focus({ preventScroll: true });
  };
  function closeAll(refocus: boolean) {
    while (layers.length) layers.pop()!.remove();
    if (!openAt) return;
    openAt.setAttribute("aria-expanded", "false");
    if (refocus) openAt.focus({ preventScroll: true });
    openAt = null;
  }

  // A press on a title opens it, or closes it if it's open; sliding onto another title while one is
  // open opens that one, and the press that follows keeps it open (as macOS does).
  let slid: HTMLButtonElement | null = null;
  for (const t of titles) {
    t.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      e.preventDefault();
      if (slid === t) { slid = null; return; }
      openAt === t ? closeAll(false) : open(t);
    });
    t.addEventListener("click", (e) => { if (e.detail === 0) (openAt === t ? closeAll(false) : open(t, true)); }); // a screen reader's press
    t.addEventListener("pointerenter", () => { if (openAt && openAt !== t) { open(t); slid = t; } });
    t.addEventListener("pointerleave", () => { if (slid === t) slid = null; });
    t.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); open(t, true); }
    });
  }
  const shown = () => titles.filter((b) => b.offsetParent !== null);
  mac.addEventListener("keydown", (e) => {
    if (!layers.length) return;
    const inMenu = (document.activeElement as Element | null)?.closest<HTMLElement>(".mmenu");
    const depth = inMenu ? +inMenu.dataset.depth! : 0, m = layers[depth] ?? layers[0], list = items(m);
    const i = list.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const down = e.key === "ArrowDown", n = list.length;
      list[i < 0 ? (down ? 0 : n - 1) : (i + (down ? 1 : n - 1)) % n]?.focus({ preventScroll: true });
    } else if (e.key === "ArrowRight" && list[i]?.hasAttribute("aria-haspopup")) {
      e.preventDefault(); list[i].click(); items(layers[depth + 1])[0]?.focus({ preventScroll: true });
    } else if (e.key === "ArrowLeft" && depth > 0) {
      e.preventDefault(); const from = layers[depth - 1].querySelector<HTMLElement>("[aria-expanded=true]"); layers.pop()!.remove();
      from?.setAttribute("aria-expanded", "false"); from?.focus({ preventScroll: true });
    } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && openAt) {
      e.preventDefault(); const s = shown(), j = s.indexOf(openAt);
      open(s[(j + (e.key === "ArrowRight" ? 1 : s.length - 1)) % s.length], true);
    } else if (e.key === "Escape") {
      e.preventDefault(); e.stopPropagation(); closeAll(true);
    } else if (e.key === "Tab") closeAll(false);
  });
  document.addEventListener("pointerdown", (e) => {
    const t = e.target as Element;
    if (layers.length && !t.closest(".mmenu,.mb-m")) closeAll(false);
  }, true);
  // Curtain's menu and these never show together
  for (const b of mac.querySelectorAll("[data-opens-menu]")) b.addEventListener("pointerdown", () => closeAll(false));

  // --- Control Center (src/cc.ts), loaded on its first click ---
  const ccBtn = $<HTMLButtonElement>(".mb-cc");
  ccBtn.addEventListener("click", () => void import("./cc").then((m) => m.mount(mac, ccBtn, {
    dark: () => !!theme()?.dark, setLook, wired: () => nav.connection?.type === "ethernet",
    wallpaperName: () => wpOf(mac.dataset.wp)?.name ?? "", nextWallpaper, openNotch: () => opts.openNotch?.(),
  }).open(true)), { once: true });

  return { wallpaper, nextWallpaper, showWindow };
}
