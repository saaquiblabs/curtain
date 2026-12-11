// Curtain's menu, rebuilt in HTML for the Mac playground under ⌃⌥C (#69), from the app's own
// layout (Sources/UI.swift: PopoverView, ScreenRow, PillButton, BrightnessSlider, SwitchRow; the
// desk map, Sources/DeskMap.swift) and colours (Sources/Theme.swift; styles/playmenu.css). Its words
// come from src/playground.mjs (the app's Wording.swift). Fetched the first time a visitor points
// at, focuses or taps a curtain in a menu bar (index.astro), so a page load alone stays inside
// tests/verify.mjs's budget, as the header's lamp does.
// Icons: the app's own SF Symbols (Sources/UI.swift), exported by scripts/sf-symbols.swift to
// public/sf and drawn as masks (.sf, in index.astro's styles), so they take the menu's colours.
// Its CSS comes with it, as a string: imported plainly, Astro would inline it into the page.
import css from "./styles/playmenu.css?inline";
import * as P from "./playground.mjs";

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
const svg = (name: string) => `<i class="sf" style="--i:url(/sf/${name}.webp)" aria-hidden="true"></i>`;
const sw = (label: string, on: boolean, detail = "", key = "") =>
  `<button type="button" role="switch" aria-checked="${on}" class="pm-sw"${key && ` data-sw="${key}"`}><span>${label}${detail && `<small>${detail}</small>`}</span><i></i></button>`;

function markup(desk: P.Desk) {
  return `<div class="pm-head">${svg("curtains.open")}<span class="pm-word">Curtain</span><span class="pm-sum"></span></div>
<div class="pm-map" role="img">${desk.map((s) => `<span class="pm-tile${s.builtin ? " mac" : ""}" data-id="${s.id}"><i class="g"><i class="dl"></i><i class="dr"></i></i><i class="ft"></i><b>${s.name}</b></span>`).join("")}</div>
<p class="pm-line" aria-hidden="true"></p>
<div class="pm-rows">${desk.map((s) => `<div class="pm-row" role="group" aria-label="${s.name}" data-id="${s.id}"><i class="dl"></i><i class="dr"></i>
<span class="pm-badge">${svg(s.builtin ? "laptopcomputer" : "display")}</span><span class="pm-name">${s.name}</span><span class="pm-btns"></span>
<label class="pm-bar"><input type="range" min="5" max="100" aria-label="${s.name} brightness"><span class="pm-pct" aria-hidden="true"></span></label><p class="pm-off"></p></div>`).join("")}</div>
<div class="pm-sws">${sw("Follow the Mac", false, "Monitors match your MacBook’s brightness", "follow")}${sw("Brightness keys", true, "Change the screen under the pointer")}${sw("Open at login", false)}</div>
<div class="pm-foot"><span class="pm-keys"><span class="sr">Control Option C turns other screens off / on</span><span class="keys" aria-hidden="true"><kbd>⌃</kbd><kbd>⌥</kbd><kbd>C</kbd></span> <span aria-hidden="true">turns other screens off / on</span></span><button type="button" class="pm-quit">Quit</button></div>`;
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
  const line = $(".pm-line");
  let follow = false;

  const draw = () => {
    const desk_ = host.get(), off = desk_.some((s) => s.state !== "on");
    $(".pm-head .sf").style.setProperty("--i", `url(/sf/curtains.${off ? "closed" : "open"}.webp)`);
    $(".pm-sum").textContent = P.summary(desk_);
    $(".pm-map").setAttribute("aria-label", P.mapLabel(desk_));
    for (const s of desk_) {
      const tile = $(`.pm-tile[data-id=${s.id}]`), row = $(`.pm-row[data-id=${s.id}]`), pct = Math.round(s.brightness * 100);
      tile.dataset.state = s.state; tile.style.setProperty("--b", String(s.brightness));
      const range = $<HTMLInputElement>("input", row);
      range.value = String(pct); range.setAttribute("aria-valuetext", `${pct} percent`); range.style.setProperty("--v", String((pct - 5) / 95));
      // Near the end the percent moves onto the fill, left of the knob (Theme.Size.percentRoom).
      const p = $(".pm-pct", row), v = (pct - 5) / 95; p.textContent = `${pct}%`;
      p.classList.toggle("on", v > 0.78); p.style.right = v > 0.78 ? `calc(${1 - v} * (100% - 26px) + 32px)` : "";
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
    if (menu.hidden) return;
    const d = into.getBoundingClientRect(), a = icon.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.left = `${Math.max(8, Math.min(d.width - w - 8, a.right - d.left - w + 14))}px`;
    menu.style.top = `${a.bottom - d.top + 6}px`;
  };
  const open = () => {
    menu.hidden = false; into.dataset.menu = "open"; draw(); place();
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
  document.addEventListener("pointerdown", (e) => { const t = e.target as Element; if (!menu.contains(t) && !t.closest(".cicon,[data-opens-menu]")) close(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(menu.contains(document.activeElement) || !!(e.target as Element).closest?.(".cicon")); });
  into.addEventListener("focusout", (e) => { const t = e.relatedTarget as Element | null; if (t && !menu.contains(t) && t !== icon) close(); });

  draw();
  return { draw, open, toggle: () => (menu.hidden ? open() : close()) };
}
