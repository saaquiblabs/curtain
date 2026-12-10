// Curtain's menu, rebuilt in HTML for the Mac playground under ⌃⌥C (#69), from the app's own
// layout (Sources/UI.swift: PopoverView, ScreenRow, PillButton, BrightnessSlider, SwitchRow; the
// desk map, Sources/DeskMap.swift) and colours (Sources/Theme.swift; styles/playmenu.css). Its words
// come from src/playground.mjs (the app's Wording.swift). Fetched the first time a visitor points
// at, focuses or taps a curtain in a menu bar (index.astro), so a page load alone stays inside
// tests/verify.mjs's budget, as the header's lamp does.
// Icons: Material Symbols (Apache-2.0, © Google) in place of the app's SF Symbols, which may only be
// used on Apple platforms: laptop_mac, monitor, power_settings_new (Turn off / on), power_off
// (Disconnect), power (Reconnect); the menu bar's curtains and curtains_closed are in index.astro.
// Its CSS comes with it, as a string: imported plainly, Astro would inline it into the page.
import css from "./styles/playmenu.css?inline";
import * as P from "./playground.mjs";

type Kind = P.Kind;
export interface Host {
  desk: HTMLElement;
  icons: HTMLButtonElement[];
  get(): P.Desk;
  /** A change the visitor made, and what to say about it. */
  tell(next: P.Desk, words: string): void;
  /** A slider moved (Follow the Mac is the menu's to know). */
  level(id: string, value: number, follow: boolean): void;
}

const ICON: Record<string, string> = {
  mac: "M80-160q-33 0-56.5-23.5T0-240h160q-33 0-56.5-23.5T80-320v-440q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v440q0 33-23.5 56.5T800-240h160q0 33-23.5 56.5T880-160H80Zm80-160h640v-440H160v440Z",
  mon: "M160-240q-33 0-56.5-23.5T80-320v-440q0-33 23.5-56.5T160-840h640q33 0 56.5 23.5T880-760v440q0 33-23.5 56.5T800-240H680l28 28q6 6 9 13.5t3 15.5v23q0 17-11.5 28.5T680-120H280q-17 0-28.5-11.5T240-160v-23q0-8 3-15.5t9-13.5l28-28H160Zm0-80h640v-440H160v440Z",
  power: "M440-480v-320q0-17 11.5-28.5T480-840q17 0 28.5 11.5T520-800v320q0 17-11.5 28.5T480-440q-17 0-28.5-11.5T440-480Zm40 360q-74 0-139.5-28.5T226-226q-49-49-77.5-114.5T120-480q0-69 25.5-132.5T217-726q11-12 28-12t29 12q11 11 10 27.5T272-669q-34 38-53 86.5T200-480q0 116 82 198t198 82q117 0 198.5-82T760-480q0-54-19-103.5T687-671q-11-12-11.5-28t10.5-27q12-12 29-12t28 12q47 50 72 113.5T840-480q0 74-28.5 139.5t-77 114.5q-48.5 49-114 77.5T480-120Z",
  unplug: "M420-120q-17 0-28.5-11.5T380-160v-80L263-357q-11-11-17-25.5t-6-30.5v-187q0-24 11-45t32-32l77 77h-40v186l140 140v74h40v-74l37-37L84-764q-11-11-11-28t11-28q11-11 28-11t28 11l680 680q11 11 11 28t-11 28q-11 11-28 11t-28-11L594-254l-14 14v80q0 17-11.5 28.5T540-120H420Zm266-268-46-46v-166H474L320-754v-46q0-17 11.5-28.5T360-840q17 0 28.5 11.5T400-800v120h160v-120q0-17 11.5-28.5T600-840q17 0 28.5 11.5T640-800v160l-40-40h40q33 0 56.5 23.5T720-600v145q0 16-6 30.5T697-399l-11 11Z",
  plug: "M460-200h40v-74l140-140v-186H320v186l140 140v74Zm-80 40v-80L263-357q-11-11-17-25.5t-6-30.5v-187q0-33 23.5-56.5T320-680h40l-40 40v-160q0-17 11.5-28.5T360-840q17 0 28.5 11.5T400-800v120h160v-120q0-17 11.5-28.5T600-840q17 0 28.5 11.5T640-800v160l-40-40h40q33 0 56.5 23.5T720-600v187q0 16-6 30.5T697-357L580-240v80q0 17-11.5 28.5T540-120H420q-17 0-28.5-11.5T380-160Z",
};
const VERB: Record<Kind, [string, string]> = { turnOff: ["Turn off", "power"], turnOn: ["Turn on", "power"], disconnect: ["Disconnect", "unplug"], reconnect: ["Reconnect", "plug"] };
const svg = (name: string) => `<svg aria-hidden="true"><use href="#pi-${name}"/></svg>`;
const sw = (label: string, on: boolean, detail = "", key = "") =>
  `<button type="button" role="switch" aria-checked="${on}" class="pm-sw"${key && ` data-sw="${key}"`}><span>${label}${detail && `<small>${detail}</small>`}</span><i></i></button>`;

function markup(desk: P.Desk) {
  return `<svg class="pm-sprite" aria-hidden="true"><defs>${Object.entries(ICON).map(([k, d]) => `<symbol id="pi-${k}" viewBox="0 -960 960 960"><path d="${d}"/></symbol>`).join("")}</defs></svg>
<div class="pm-head"><svg aria-hidden="true"><use href="#pi-open"/></svg><span class="pm-word">Curtain</span><span class="pm-sum"></span></div>
<div class="pm-map" role="img">${desk.map((s) => `<span class="pm-tile${s.builtin ? " mac" : ""}" data-id="${s.id}"><i class="g"><i class="dl"></i><i class="dr"></i></i><i class="ft"></i><b>${s.name}</b></span>`).join("")}</div>
<p class="pm-line" aria-hidden="true"></p>
<div class="pm-rows">${desk.map((s) => `<div class="pm-row" role="group" aria-label="${s.name}" data-id="${s.id}"><i class="dl"></i><i class="dr"></i>
<span class="pm-badge">${svg(s.builtin ? "mac" : "mon")}</span><span class="pm-name">${s.name}</span><span class="pm-btns"></span>
<label class="pm-bar"><input type="range" min="5" max="100" aria-label="${s.name} brightness"><span class="pm-pct" aria-hidden="true"></span></label><p class="pm-off"></p></div>`).join("")}</div>
<div class="pm-sws">${sw("Follow the Mac", false, "Monitors match your MacBook’s brightness", "follow")}${sw("Brightness keys", true, "Change the screen under the pointer")}${sw("Open at login", false)}</div>
<div class="pm-foot"><span class="pm-keys"><span class="sr">Control Option C turns other screens off / on</span><span class="keys" aria-hidden="true"><kbd>⌃</kbd><kbd>⌥</kbd><kbd>C</kbd></span> <span aria-hidden="true">turns other screens off / on</span></span><button type="button" class="pm-quit">Quit</button></div>`;
}

export function mount(host: Host) {
  const { desk, icons } = host;
  document.head.append(Object.assign(document.createElement("style"), { textContent: css }));
  const menu = document.createElement("div");
  Object.assign(menu, { className: "pmenu", id: "pg-menu", tabIndex: -1, hidden: true });
  menu.setAttribute("role", "dialog"); menu.setAttribute("aria-label", "Curtain’s menu");
  menu.innerHTML = markup(host.get());
  desk.querySelector(".fit")!.after(menu);
  for (const i of icons) i.setAttribute("aria-controls", menu.id);
  const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = menu) => root.querySelector<T>(sel)!;
  const line = $(".pm-line");
  let anchor: HTMLButtonElement | null = null, follow = false;

  const draw = () => {
    const desk_ = host.get(), off = desk_.some((s) => s.state !== "on");
    $(".pm-head use").setAttribute("href", off ? "#pi-closed" : "#pi-open");
    $(".pm-sum").textContent = P.summary(desk_);
    $(".pm-map").setAttribute("aria-label", P.mapLabel(desk_));
    for (const s of desk_) {
      const tile = $(`.pm-tile[data-id=${s.id}]`), row = $(`.pm-row[data-id=${s.id}]`), pct = Math.round(s.brightness * 100);
      tile.dataset.state = s.state; tile.style.setProperty("--b", String(s.brightness));
      const range = $<HTMLInputElement>("input", row);
      range.value = String(pct); range.setAttribute("aria-valuetext", `${pct} percent`); range.style.setProperty("--v", String((pct - 5) / 95));
      $(".pm-pct", row).textContent = `${pct}%`;
      $(".pm-off", row).textContent = s.state === "on" ? "" : P.offLine(desk_, s.id);
      const pills = $(".pm-btns", row);
      if (row.dataset.state !== s.state) {
        // Turn off becomes Turn on under the pointer, as in the app; focus follows to it.
        const had = pills.contains(document.activeElement);
        pills.innerHTML = P.buttons(s).map((k) => `<button type="button" data-k="${k}" aria-label="${VERB[k][0]} ${s.name}"${k === "turnOn" || k === "reconnect" ? ' class="solid"' : ""}>${svg(VERB[k][1])}${VERB[k][0]}</button>`).join("");
        row.dataset.state = s.state;
        if (had) $<HTMLButtonElement>("button", pills).focus();
      }
      // The last screen on can't go: its buttons stay, greyed, and say why when pointed at.
      for (const b of pills.querySelectorAll("[data-k=turnOff],[data-k=disconnect]")) b.setAttribute("aria-disabled", String(!P.canTurnOff(desk_, s.id)));
    }
  };

  // Pointing at a control shows its result: the line under the map, its tile halfway (#26).
  const preview = (el: Element | null, value?: number) => {
    menu.querySelectorAll<HTMLElement>(".pm-tile,.pm-row").forEach((t) => { delete t.dataset.preview; t.classList.remove("lit"); });
    const desk_ = host.get(), row = el?.closest<HTMLElement>(".pm-row"), id = row?.dataset.id, k = (el as HTMLElement | null)?.dataset?.k as Kind | undefined;
    const tile = id ? $(`.pm-tile[data-id=${id}]`) : null;
    if (row && tile) { row.classList.add("lit"); tile.classList.add("lit"); }
    if (id && k && tile) { line.textContent = P.line(desk_, id, k); if (k === "turnOn" || k === "reconnect" || P.canTurnOff(desk_, id)) tile.dataset.preview = k; }
    else if (id && el?.matches("input")) line.textContent = P.brightnessLine(desk_.find((s) => s.id === id)!.name, value ?? +(el as HTMLInputElement).value / 100);
    else if (el?.matches(".pm-quit")) { line.textContent = P.QUIT_LINE; menu.querySelectorAll<HTMLElement>(".pm-tile[data-state=off]").forEach((t) => (t.dataset.preview = "turnOn")); }
    else line.textContent = "";
  };
  const here = () => (menu.contains(document.activeElement) && document.activeElement !== menu ? document.activeElement : null);
  // A finger has no hover: previews are for a pointer or the keyboard, never left behind by a tap.
  let touch = false;
  menu.addEventListener("pointerdown", (e) => { touch = e.pointerType === "touch"; }, true);
  menu.addEventListener("keydown", () => { touch = false; }, true);
  const pointed = (e: Event) => preview(touch ? null : (e.target as Element).closest("[data-k],input,.pm-quit,.pm-row"));
  menu.addEventListener("pointerover", pointed); menu.addEventListener("focusin", pointed);
  menu.addEventListener("pointerleave", () => preview(here()));
  menu.addEventListener("pointermove", (e) => {
    const r = (e.target as Element).closest("input"); if (!r) return;
    const b = r.getBoundingClientRect(); preview(r, Math.max(P.MIN, Math.min(1, (e.clientX - b.left - 13) / (b.width - 26))));
  });

  menu.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>("[data-k],.pm-sw,.pm-quit");
    if (!b) return;
    if (b.matches(".pm-sw")) {
      const on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(on));
      if (b.dataset.sw === "follow" && (follow = on)) host.level(P.YOU, host.get().find((s) => s.id === P.YOU)!.brightness, true);
    } else if (b.matches(".pm-quit")) {
      host.tell(P.quit(host.get()), "Curtain quit, and every screen came back on."); close(true);
    } else if (b.getAttribute("aria-disabled") !== "true") {
      const id = b.closest<HTMLElement>(".pm-row")!.dataset.id!, next = P.act(host.get(), id, b.dataset.k as Kind), s = next.find((x) => x.id === id)!;
      host.tell(next, s.state === "on" ? `${s.name} is on.` : P.offLine(next, id));
      preview(touch ? null : here());
    }
  });
  menu.addEventListener("input", (e) => {
    const r = e.target as HTMLInputElement;
    host.level(r.closest<HTMLElement>(".pm-row")!.dataset.id!, +r.value / 100, follow); preview(r);
  });

  // Opens under the icon clicked, like a menu bar app; Esc, a click outside or the icon again closes it.
  const place = () => {
    if (!anchor || getComputedStyle(menu).position !== "absolute") return;
    const d = desk.getBoundingClientRect(), a = anchor.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.left = `${Math.max(0, Math.min(d.width - w, a.right - d.left - w + 14))}px`;
    menu.style.top = `${a.bottom - d.top + 6}px`;
  };
  const open = (icon: HTMLButtonElement) => {
    anchor = icon; menu.hidden = false; desk.dataset.menu = "open"; draw(); place();
    for (const i of icons) i.setAttribute("aria-expanded", String(i === icon));
    menu.focus({ preventScroll: true });
  };
  const close = (refocus = false) => {
    if (menu.hidden) return;
    menu.hidden = true; delete desk.dataset.menu; preview(null);
    for (const i of icons) i.setAttribute("aria-expanded", "false");
    if (refocus) anchor?.focus();
  };
  addEventListener("resize", place);
  document.addEventListener("pointerdown", (e) => { const t = e.target as Element; if (!menu.contains(t) && !t.closest(".cicon")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(menu.contains(document.activeElement) || !!(e.target as Element).closest?.(".cicon")); });
  desk.addEventListener("focusout", (e) => { const t = e.relatedTarget as Element | null; if (t && !menu.contains(t) && !t.closest(".cicon")) close(); });

  draw();
  return { draw, toggle: (icon: HTMLButtonElement) => (menu.hidden || anchor !== icon ? open(icon) : close()) };
}
