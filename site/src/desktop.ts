// The Mac on the first screen (#69): its menu bar's menus, the Curtain window, the Dock, the
// wallpapers, the look and the clock. Written for this page. Curtain's own menu is src/playmenu.ts;
// index.astro wires the two together.
//
// Menus behave as macOS's: click a title to open it, then slide along the bar to switch; arrows,
// Return and Esc work from the keyboard; a click anywhere else closes. Items are buttons or links
// (role=menuitem), checkmarks are menuitemradio.

export type Item = "-" | {
  label: string;
  key?: string;
  href?: string;
  run?: () => void;
  off?: boolean;
  checked?: () => boolean;
  sub?: () => Item[];
};

const WALLPAPERS = ["dusk", "afterglow", "linen", "midnight"] as const;
type Wallpaper = (typeof WALLPAPERS)[number];
const WP_KEY = "curtain-wallpaper";
const title = (s: string) => s[0].toUpperCase() + s.slice(1);

interface Theme { readonly dark: boolean; system: MediaQueryList }
const theme = () => (window as unknown as { curtainTheme?: Theme }).curtainTheme;

export interface Desktop {
  wallpaper(name: Wallpaper): void;
  nextWallpaper(): void;
  showWindow(): void;
}

export function desktop(mac: HTMLElement, opts: { repo: string; brew: string; openMenu: () => void }): Desktop {
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => mac.querySelector<T>(sel)!;
  const win = $(".win"), dock = $(".dock"), notif = $(".notif");

  // --- the wallpaper: it changes by itself about every 10 s, crossfading (the page's CSS), so a
  // visitor sees at once that this Mac is a demo (owner, after theboring.name). Not with Reduce
  // Motion, not while the Mac is off screen, the tab hidden or a menu open. A wallpaper the visitor
  // picks (View › Change Wallpaper, or the Dock) stays: it's kept between visits and ends the cycle.
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const after = (name: Wallpaper) => WALLPAPERS[(WALLPAPERS.indexOf(name) + 1) % WALLPAPERS.length];
  let picked = false, seen = true;
  const wallpaper = (name: Wallpaper) => {
    mac.dataset.wp = name; picked = true;
    try { localStorage.setItem(WP_KEY, name); } catch { /* this visit only */ }
  };
  const nextWallpaper = () => wallpaper(after(mac.dataset.wp as Wallpaper));
  try { const kept = localStorage.getItem(WP_KEY); if (WALLPAPERS.includes(kept as Wallpaper)) mac.dataset.wp = kept!; } catch { /* default */ }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(mac);
  setInterval(() => {
    if (picked || still.matches || !seen || document.hidden || mac.dataset.menu || mac.querySelector(".mmenu")) return;
    mac.dataset.wp = after(mac.dataset.wp as Wallpaper);
  }, 10_000);

  // --- the look: the menu bar's moon (or sun) pulls the header's lamp, so it ripples from up there ---
  const lamp = () => document.querySelector<HTMLButtonElement>("[data-lamp]");
  const look = $<HTMLButtonElement>(".mb-look");
  const syncLook = () => {
    const dark = !!theme()?.dark;
    mac.toggleAttribute("data-dark", dark);
    look.setAttribute("aria-label", dark ? "Day" : "Night");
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
  const hideWindow = () => { win.hidden = true; curtainDock.focus({ preventScroll: true }); };
  const showWindow = () => {
    if (!win.hidden) return;
    win.hidden = false;
    curtainDock.classList.remove("bounce"); void curtainDock.offsetWidth; curtainDock.classList.add("bounce");
  };
  $(".l-close").addEventListener("click", hideWindow);
  $(".l-min").addEventListener("click", hideWindow);
  curtainDock.addEventListener("click", showWindow);
  $("[data-dock=wallpaper]").addEventListener("click", nextWallpaper);
  $(".nt-x").addEventListener("click", () => { notif.dataset.gone = ""; });

  // --- the Dock swells toward the pointer, as macOS's does (with Reduce Motion it stays still) ---
  const icons = [...dock.querySelectorAll<HTMLElement>(".dk")];
  const tile = () => parseFloat(getComputedStyle(mac).getPropertyValue("--tile")) || 57;
  dock.addEventListener("pointermove", (e) => {
    if (still.matches || e.pointerType !== "mouse") return;
    const t = tile();
    for (const el of icons) {
      const r = el.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
      // up to 76 pt from 57 (the owner's Dock), fading out over two and a half icons either side
      el.style.setProperty("--s", String(1 + (76 / 57 - 1) * Math.max(0, Math.cos(Math.min(d / (t * 2.5), 1) * Math.PI / 2))));
    }
  });
  dock.addEventListener("pointerleave", () => icons.forEach((el) => el.style.removeProperty("--s")));

  // --- the clock: the visitor's own day and time, as macOS shows it ---
  const clock = () => {
    const d = new Date();
    $(".clock-d").textContent = d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short" }).replace(",", "");
    $(".clock-t").textContent = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };
  clock(); setInterval(clock, 15_000);

  // --- the menus ---
  const go = (id: string) => () => document.getElementById(id)?.scrollIntoView({ block: "start" });
  const copy = () => navigator.clipboard?.writeText(opts.brew).catch(() => {});
  const MENUS: Record<string, () => Item[]> = {
    apple: () => [
      { label: "About Curtain", run: showWindow },
      "-",
      { label: "System Settings…", off: true },
      { label: "App Store…", off: true },
      "-",
      { label: "Curtain on GitHub", href: opts.repo },
    ],
    finder: () => [
      { label: "About Finder", off: true },
      "-",
      { label: "Settings…", key: "⌘,", off: true },
      "-",
      { label: "Hide Finder", key: "⌘H", off: true },
    ],
    file: () => [
      { label: "New Curtain Window", key: "⌘N", run: showWindow },
      { label: "Close Window", key: "⌘W", run: hideWindow, off: win.hidden !== false },
      "-",
      { label: "Get Info", key: "⌘I", run: go("see") },
    ],
    edit: () => [
      { label: "Undo", key: "⌘Z", off: true },
      "-",
      { label: "Copy Install Command", key: "⌘C", run: copy },
      { label: "Paste", key: "⌘V", off: true },
      { label: "Select All", key: "⌘A", off: true },
    ],
    view: () => [
      { label: "Change Wallpaper", sub: () => WALLPAPERS.map((w) => ({ label: title(w), checked: () => mac.dataset.wp === w, run: () => wallpaper(w) })) },
      { label: "Appearance", sub: () => [
        { label: "Light", checked: () => !theme()?.dark, run: () => setLook(false) },
        { label: "Dark", checked: () => !!theme()?.dark, run: () => setLook(true) },
      ] },
    ],
    go: () => [
      { label: "One Key: ⌃⌥C", run: go("keys") },
      { label: "See It", run: go("see") },
      { label: "Turn Off or Disconnect", run: go("which") },
      "-",
      { label: "Privacy", href: "/privacy" },
      { label: "What’s New", href: "/changelog" },
      "-",
      { label: "Install", run: go("install") },
      { label: "GitHub", href: opts.repo },
    ],
    window: () => [
      { label: "Minimise", key: "⌘M", run: hideWindow, off: win.hidden !== false },
      { label: "Bring All to Front", run: showWindow },
      "-",
      { label: "Curtain", checked: () => !win.hidden, run: showWindow },
    ],
    help: () => [
      { label: "Curtain Help", href: `${opts.repo}#readme` },
      { label: "Report a Problem", href: `${opts.repo}/issues` },
      { label: "Open Curtain’s Menu", run: opts.openMenu },
    ],
  };

  const titles = [...mac.querySelectorAll<HTMLButtonElement>(".mb-m")];
  let openAt: HTMLButtonElement | null = null;
  const layers: HTMLElement[] = [];

  const build = (items: Item[], depth: number): HTMLElement => {
    const m = document.createElement("div");
    m.className = "mmenu"; m.setAttribute("role", "menu"); m.dataset.depth = String(depth);
    for (const it of items) {
      if (it === "-") { m.append(Object.assign(document.createElement("hr"), { role: "separator" })); continue; }
      const el = it.href && !it.off ? Object.assign(document.createElement("a"), { href: it.href }) : document.createElement("button");
      if (el instanceof HTMLButtonElement) el.type = "button";
      el.tabIndex = -1;
      el.setAttribute("role", it.checked ? "menuitemradio" : "menuitem");
      if (it.checked) el.setAttribute("aria-checked", String(it.checked()));
      if (it.off) el.setAttribute("aria-disabled", "true");
      if (it.sub) { el.setAttribute("aria-haspopup", "menu"); el.setAttribute("aria-expanded", "false"); }
      el.textContent = it.label;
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

  return { wallpaper, nextWallpaper, showWindow };
}
