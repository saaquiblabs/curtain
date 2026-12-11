// Curtain's menu, rebuilt in HTML for the Mac on the first screen and the desk under ⌃⌥C (#69),
// point for point from the app: Sources/UI.swift (PopoverView, ScreenRow, PillButton,
// BrightnessSlider, SwitchRow, Keycap, StitchedThread, QuitButton), Sources/DeskMap.swift (DeskTile,
// Drapes) and Sources/Theme.swift (every colour, size and timing: styles/playmenu.css). A CSS px is
// one of the app's points. Where the map's tiles go and what a preview shows come from
// src/playground.mjs (DeskLayout.tiles, TilePreview.look), its words from Wording.swift's port.
// Checked against `make renders` side by side (docs/screenshots).
//
// Fetched the first time a visitor points at, focuses or taps a curtain in a menu bar
// (index.astro), so a page load alone stays inside tests/verify.mjs's budget. Its CSS comes with
// it, as a string: imported plainly, Astro would inline it into the page.
// Icons: the app's own SF Symbols, exported by scripts/sf-symbols.swift to public/sf, drawn as masks.
import css from "./styles/playmenu.css?inline";
import * as P from "./playground.mjs";
import { lenovoStandSVG, macBaseSVG } from "./devices";

type Kind = P.Kind;
export interface Host {
  /** The desktop the menu opens on, under its menu bar icon. */
  into: HTMLElement;
  icon: HTMLButtonElement;
  get(): P.Desk;
  /** A change the visitor made, and what to say about it. */
  tell(next: P.Desk, words: string): void;
  /** A slider moved (Follow the Mac is the menu's to know). */
  level(id: string, value: number, follow: boolean): void;
}

const VERB: Record<Kind, [string, string]> = { turnOff: ["Turn off", "power"], turnOn: ["Turn on", "power"], disconnect: ["Disconnect", "cable.connector.slash"], reconnect: ["Reconnect", "cable.connector"] };
// Each symbol at its own size, as SwiftUI lays it out: its box in pixels exported at 32 pt × 3
// (scripts/sf-symbols.swift), scaled to the point size it's drawn at.
const BOX: Record<string, [number, number]> = { power: [117, 120], "cable.connector.slash": [96, 129], "cable.connector": [57, 129], laptopcomputer: [162, 96], display: [138, 114] };
const sf = (name: string, cls = "", pt = 0) => {
  const b = BOX[name], size = pt && b ? `;width:${(b[0] / 96) * pt}px;height:${(b[1] / 96) * pt}px` : "";
  return `<i class="sf${cls && ` ${cls}`}" style="--i:url(/sf/${name}.webp)${size}" aria-hidden="true"></i>`;
};
const sw = (label: string, on: boolean, detail = "", key = "") =>
  `<div class="pm-sw"><span><span>${label}</span>${detail && `<small>${detail}</small>`}</span><button type="button" role="switch" aria-checked="${on}" aria-label="${label}"${key && ` data-sw="${key}"`}><i></i></button></div>`;

// The map (#70 round 8, owner: "it wastes its space"): the screens as a stack, as they sit on the
// desk, left to right, overlapping; each on its own stand (Lenovo's L-series under a monitor, the
// MacBook on its base: src/devices.ts) and each showing its part of the desktop's wallpaper. The
// one you choose comes forward; the others step back. A 27-inch monitor is 140 px wide on its side,
// 116 px tall standing up (a little wider than to scale, so its tile reads); the MacBook 108.
const MAP_W = 340, FLOOR = 124, MAP_H = FLOOR + 16;
type Tile = P.Rect & { stand: number; u: number };
function stack(desk: P.Desk): Tile[] {
  const u = 140 / 1000; // one stand unit (src/devices.ts): a thousandth of a landscape monitor
  const sized = desk.map((s) => {
    const portrait = s.bounds.h > s.bounds.w;
    const w = s.builtin ? 108 : portrait ? Math.round((116 * s.bounds.w) / s.bounds.h * 1.12) : 140;
    const h = s.builtin ? (w * s.bounds.h) / s.bounds.w : portrait ? 116 : (w * s.bounds.h) / s.bounds.w;
    const stand = s.builtin ? 0 : portrait ? 7 : 18; // how much stand shows under the screen, px
    return { w, h, stand };
  });
  const order = desk.map((s, i) => i).sort((a, b) => desk[a].bounds.x - desk[b].bounds.x);
  const xs: number[] = [];
  let x = 0;
  order.forEach((i, k) => {
    if (k) x -= Math.round(Math.min(sized[i].w, sized[order[k - 1]].w) * 0.2);
    xs[i] = x; x += sized[i].w;
  });
  const left = (MAP_W - x) / 2;
  return desk.map((s, i) => {
    const z = sized[i], bottom = s.builtin ? FLOOR + 3 - 4 : FLOOR - z.stand;
    return { x: Math.round(left + xs[i]), y: Math.round(bottom - z.h), w: z.w, h: Math.round(z.h), stand: z.stand, u };
  });
}

function markup(desk: P.Desk) {
  const frames = stack(desk);
  const tile = (s: P.Screen, f: Tile) => {
    const r = s.builtin ? "6px 6px 2px 2px" : "4px";
    const base = s.builtin
      ? `<i class="t-base" style="width:${((979 / 836) * 100).toFixed(2)}%">${macBaseSVG(`pmb-${s.id}`)}</i>`
      : `<i class="t-base" style="width:${(470 * f.u).toFixed(1)}px;height:${((f.stand / f.u + 14) * f.u).toFixed(1)}px">${lenovoStandSVG(`pms-${s.id}`, f.stand / f.u)}</i>`;
    return `<span class="pm-tile${s.builtin ? " mac" : ""}" data-id="${s.id}" style="left:${f.x}px;top:${f.y}px;width:${f.w}px;height:${f.h}px;--r:${r};--lb:${FLOOR + 7 - (f.y + f.h)}px;--mx:${-f.x}px;--my:${-f.y}px">
<i class="t-body"><i class="t-glass"><i class="dl"></i><i class="dr"></i></i></i>
<svg class="t-out" aria-hidden="true"><rect x=".75" y=".75" width="${f.w - 1.5}" height="${f.h - 1.5}" rx="${s.builtin ? 5.25 : 3.25}" /></svg>
<i class="t-ring"></i>${base}<b>${s.name}</b></span>`;
  };
  return `<div class="pm-in">
<div class="pm-head">${sf("curtains.open", "pm-mark")}<span class="pm-word">Curtain</span><span class="pm-sum"></span></div>
<div class="pm-top">${desk.length > 1 ? `<div class="pm-map" role="img" style="width:${MAP_W}px;height:${MAP_H}px">${desk.map((s, i) => tile(s, frames[i])).join("")}</div>` : ""}
<p class="pm-line" aria-hidden="true"> </p></div>
<div class="pm-rows">${desk.map((s) => `<div class="pm-row" role="group" aria-label="${s.name}" data-id="${s.id}"><i class="dl"></i><i class="dr"></i>
<div class="pm-rh"><span class="pm-badge">${sf(s.builtin ? "laptopcomputer" : "display", "", 12)}</span><span class="pm-name">${s.name}</span><span class="pm-btns"></span></div>
<div class="pm-bar"><i class="b-fill"><i class="b-pct"></i></i><i class="b-knob">${sf("sun.max.fill")}</i><i class="b-pct out"></i><input type="range" min="0" max="100" aria-label="${s.name} brightness"></div><p class="pm-off"></p></div>`).join("")}</div>
<i class="pm-thread"></i>
<div class="pm-sws">${sw("Follow the Mac", false, "Monitors match your MacBook’s brightness", "follow")}${sw("Brightness keys", true, "Change the screen under the pointer")}${sw("Open at login", false)}</div>
<i class="pm-thread"></i>
<div class="pm-foot"><span class="pm-keys"><span class="sr">Control Option C turns other screens off / on</span><span class="pm-caps" aria-hidden="true"><kbd>⌃</kbd><kbd>⌥</kbd><kbd>C</kbd></span><span aria-hidden="true">turns other screens off / on</span></span><button type="button" class="pm-quit">Quit</button></div>
</div>`;
}

export function mount(host: Host) {
  const { into, icon } = host;
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
  const menu = document.createElement("div");
  Object.assign(menu, { className: "pmenu", id: "pg-menu", tabIndex: -1, hidden: true });
  menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", "Curtain’s menu");
  menu.innerHTML = markup(host.get());
  into.append(menu);
  icon.setAttribute("aria-controls", menu.id);
  const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = menu) => root.querySelector<T>(sel)!;
  const tileOf = (id: string) => menu.querySelector<HTMLElement>(`.pm-tile[data-id=${id}]`);
  const line = $(".pm-line");
  let follow = false;
  // The tile in front: the screen you're on, until you choose another (a click on its tile).
  let front: string = P.YOU;
  const restack = () => menu.querySelectorAll<HTMLElement>(".pm-tile").forEach((t) => t.toggleAttribute("data-front", t.dataset.id === front));
  // The control under the pointer (or focus) and what it would do, shown on its tile (#26).
  let pointed: { id: string | null; preview: P.Preview } | null = null;

  // A tile, as TilePreview.look says: its drapes, its monitor or outline, its glow.
  const drawTile = (s: P.Screen) => {
    const t = tileOf(s.id); if (!t) return;
    const l = P.look(s, pointed && { ...pointed.preview, aimed: pointed.id === s.id });
    // A real change takes the drapes' own 720 ms; a preview comes and goes in 0.2 s.
    t.dataset.real = String(t.dataset.state !== s.state);
    t.style.setProperty("--closed", String(l.closed)); t.dataset.drapes = String(l.closed > 0); t.style.setProperty("--shown", String(l.shown));
    t.style.setProperty("--b", String(l.brightness)); t.dataset.state = s.state;
  };

  const draw = () => {
    const desk = host.get(), off = desk.some((s) => s.state !== "on");
    $(".pm-mark").style.setProperty("--i", `url(/sf/curtains.${off ? "closed" : "open"}.webp)`);
    $(".pm-sum").textContent = P.summary(desk);
    menu.querySelector(".pm-map")?.setAttribute("aria-label", P.mapLabel(desk));
    for (const s of desk) {
      drawTile(s);
      const row = $(`.pm-row[data-id=${s.id}]`);
      // A row's drapes close while its screen is off or disconnected (ScreenRow: screen.isOff).
      row.style.setProperty("--closed", s.state === "on" ? "0" : "1"); row.dataset.drapes = String(s.state !== "on");
      drawBar(row, s.brightness);
      $(".pm-off", row).textContent = s.state === "on" ? "" : P.offLine(desk, s.id);
      const pills = $(".pm-btns", row);
      if (row.dataset.state !== s.state) {
        // Turn off becomes Turn on under the pointer, as in the app; focus follows to it.
        const had = pills.contains(document.activeElement);
        pills.innerHTML = P.buttons(s).map((k) => `<button type="button" data-k="${k}" aria-label="${VERB[k][0]} ${s.name}"${k === "turnOn" || k === "reconnect" ? ' class="solid"' : ""}>${sf(VERB[k][1], "", 11)}<span>${VERB[k][0]}</span></button>`).join("");
        row.dataset.state = s.state;
        if (had) $<HTMLButtonElement>("button", pills).focus();
      }
      // The last screen on can't go: its buttons stay, greyed, and say why when pointed at.
      for (const b of pills.querySelectorAll("[data-k=turnOff],[data-k=disconnect]")) b.setAttribute("aria-disabled", String(!P.canTurnOff(desk, s.id)));
    }
  };

  // The brightness bar (BrightnessSlider): fill to the knob, the percent beside it, or on the fill
  // once the knob is within 52 pt of the end; the sun grows as the screen brightens.
  const drawBar = (row: HTMLElement, v: number) => {
    const bar = $(".pm-bar", row), range = $<HTMLInputElement>("input", bar), pct = Math.round(v * 100);
    range.value = String(pct); range.setAttribute("aria-valuetext", `${pct} percent`);
    const w = bar.offsetWidth || 314, fill = 26 + (w - 26) * v, inside = fill > w - 52;
    bar.style.setProperty("--fill", `${fill}px`); bar.style.setProperty("--sun", String(0.85 + 0.3 * v));
    bar.dataset.inside = String(inside);
    for (const p of bar.querySelectorAll<HTMLElement>(".b-pct")) p.textContent = `${pct}%`;
    $(".b-knob .sf", bar).style.setProperty("--i", `url(/sf/sun.${v < 0.5 ? "min" : "max"}.fill.webp)`);
  };

  // Pointing at a control shows its result: the line under the map, its tile halfway (#26).
  const preview = (el: Element | null, value?: number) => {
    menu.querySelectorAll<HTMLElement>(".pm-tile,.pm-row").forEach((t) => t.classList.remove("lit"));
    const desk = host.get(), row = el?.closest<HTMLElement>(".pm-row"), id = row?.dataset.id ?? null, k = (el as HTMLElement | null)?.dataset?.k as Kind | undefined;
    if (id) { row!.classList.add("lit"); tileOf(id)?.classList.add("lit"); }
    pointed = null;
    if (id && k) {
      line.textContent = P.line(desk, id, k);
      if (k === "turnOn" || k === "reconnect" || P.canTurnOff(desk, id)) pointed = { id, preview: { kind: k, aimed: true } };
    } else if (id && el?.matches("input")) {
      const v = value ?? +(el as HTMLInputElement).value / 100;
      line.textContent = P.brightnessLine(desk.find((s) => s.id === id)!.name, v); pointed = { id, preview: { kind: "brightness", value: v, aimed: true } };
    } else if (el?.matches(".pm-quit")) { line.textContent = P.QUIT_LINE; pointed = { id: null, preview: { kind: "quit", aimed: false } }; }
    line.classList.toggle("on", !!pointed || !!(id && k));
    if (!line.classList.contains("on")) line.textContent = " ";
    desk.forEach(drawTile);
  };
  // A tile lit by the pointer lights its row too, and the other way round.
  menu.addEventListener("pointerover", (e) => {
    const t = (e.target as Element).closest<HTMLElement>(".pm-tile");
    if (t) { preview(null); t.classList.add("lit"); $(`.pm-row[data-id=${t.dataset.id}]`).classList.add("lit"); }
  });
  const here = () => (menu.contains(document.activeElement) && document.activeElement !== menu ? document.activeElement : null);
  // A finger has no hover: previews are for a pointer or the keyboard, never left behind by a tap.
  let touch = false;
  menu.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch"; }, true);
  menu.addEventListener("keydown", () => { touch = false; }, true);
  const onPoint = (e: Event) => { if (!(e.target as Element).closest(".pm-tile")) preview(touch ? null : (e.target as Element).closest("[data-k],input,.pm-quit,.pm-row")); };
  menu.addEventListener("pointerover", onPoint); menu.addEventListener("focusin", onPoint);
  menu.addEventListener("pointerleave", () => preview(here()));
  menu.addEventListener("pointermove", (e) => {
    const r = (e.target as Element).closest("input"); if (!r || touch) return;
    const b = r.getBoundingClientRect(); preview(r, Math.max(P.MIN, Math.min(1, (e.clientX - b.left - 13) / (b.width - 26))));
  });

  menu.addEventListener("click", (e) => {
    const t = (e.target as Element).closest<HTMLElement>(".pm-tile");
    if (t) { front = t.dataset.id!; restack(); return; }
    const b = (e.target as Element).closest<HTMLElement>("[data-k],[role=switch],.pm-quit");
    if (!b) return;
    if (b.matches("[role=switch]")) {
      const on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(on));
      if (b.dataset.sw === "follow" && (follow = on)) host.level(P.YOU, host.get().find((s) => s.id === P.YOU)!.brightness, true);
    } else if (b.matches(".pm-quit")) {
      host.tell(P.quit(host.get()), "Curtain quit, and every screen came back on."); close(true);
    } else if (b.getAttribute("aria-disabled") !== "true") {
      // A click ends the preview: the real change takes over (PillButton).
      const id = b.closest<HTMLElement>(".pm-row")!.dataset.id!, next = P.act(host.get(), id, b.dataset.k as Kind), s = next.find((x) => x.id === id)!;
      // The button that takes its place waits for the pointer to come back before it previews.
      preview(touch ? null : b.closest(".pm-row"));
      host.tell(next, s.state === "on" ? `${s.name} is on.` : P.offLine(next, id));
    }
  });
  menu.addEventListener("input", (e) => {
    const r = e.target as HTMLInputElement;
    if (+r.value < P.MIN * 100) r.value = String(P.MIN * 100);
    host.level(r.closest<HTMLElement>(".pm-row")!.dataset.id!, +r.value / 100, follow); preview(r);
  });

  // Opens under the icon clicked, like a menu bar app; Esc, a click outside or the icon again closes it.
  const place = () => {
    if (menu.hidden) return;
    const d = into.getBoundingClientRect(), a = icon.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.left = `${Math.max(8, Math.min(d.width - w - 8, a.left + a.width / 2 - d.left - w / 2))}px`;
    menu.style.top = `${a.bottom - d.top + 6}px`;
  };
  const open = () => {
    // the map's tiles show the wallpaper the desktop has on now
    const wp = into.querySelector<HTMLImageElement>(".wallpaper .wp.on");
    if (wp?.currentSrc) menu.style.setProperty("--pm-wp", `url("${wp.currentSrc}")`);
    restack();
    menu.hidden = false; into.dataset.menu = "open"; draw(); place(); draw();
    icon.setAttribute("aria-expanded", "true");
    menu.focus({ preventScroll: true });
  };
  const close = (refocus = false) => {
    if (menu.hidden) return;
    menu.hidden = true; delete into.dataset.menu; preview(null);
    icon.setAttribute("aria-expanded", "false");
    if (refocus) icon.focus();
  };
  addEventListener("resize", place);
  // The icon, and Curtain in the Dock, toggle it themselves: a press on them isn't a click outside
  // (owner, #70 round 7: the Dock's icon reopened it on every click).
  const opener = ".cicon,[data-opens-menu],[data-dock=curtain]";
  document.addEventListener("pointerdown", (e) => { const t = e.target as Element; if (!menu.contains(t) && !t.closest(opener)) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(menu.contains(document.activeElement) || !!(e.target as Element).closest?.(".cicon")); });
  into.addEventListener("focusout", (e) => { const t = e.relatedTarget as Element | null; if (t && !menu.contains(t) && t !== icon && !t.closest(opener)) close(); });

  draw();
  return { draw, open, toggle: () => (menu.hidden ? open() : close()) };
}
