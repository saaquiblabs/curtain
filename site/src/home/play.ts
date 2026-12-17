// One Mac, two views (#69): the first screen is the MacBook you're on; the desk under ⌃⌥C
// (#63) shows it with its two monitors. Curtain's icon in the menu bar (and the window's and the
// notification's buttons) opens Curtain's menu (src/playmenu.ts, fetched the first time a visitor
// points at, focuses or taps one). The menu, the Try button, C and ⌃⌥C all go through src/playground.mjs, the app's own rules.
// ⌃⌥C plays it when Curtain isn't running. When it is, Curtain takes the C, but the page still sees
// ⌃⌥ come and go (chordWatcher): it plays along and, unless the desktop is on screen, brings the
// desk into view.
// Wired up by src/pages/index.astro's script.
import { keyFor, chordWatcher } from "../demo.mjs";
import * as P from "../playground.mjs";
import { desktop } from "../desktop";
import { repo, brew } from "../site";
type Desk = P.Desk;

export function play() {
  const $ = (root: ParentNode, sel: string) => root.querySelector<HTMLElement>(sel)!;
  const mac = $(document, ".mac-desk"), desk = $(document, ".desk"), sec = document.getElementById("keys")!;
  const btn = $(desk, ".try"), lbl = $(btn, ".lbl"), said = $(desk, ".said"), real = $(desk, ".real"), screens = $(desk, ".screens");
  const icon = mac.querySelector<HTMLButtonElement>(".cicon")!, banner = $(mac, ".tbo");
  let state: Desk = P.DESK, you: string = P.YOU; // you: the screen you're working on, the one ⌃⌥C keeps on
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const draw = () => {
    const off = state.some((s) => s.state !== "on");
    desk.dataset.off = String(off); btn.setAttribute("aria-pressed", String(off));
    lbl.textContent = off ? "Turn them back on" : "Turn other screens off";
    icon.setAttribute("aria-label", P.iconLabel(state));
    mac.querySelector<HTMLElement>(".cicon .sf")!.style.setProperty("--i", `url(/sf/curtains.${off ? "closed" : "open"}.svg)`);
    for (const s of state) for (const el of document.querySelectorAll<HTMLElement>(`[data-screen=${s.id}]`)) {
      el.dataset.state = s.state; el.style.setProperty("--b", String(s.brightness));
    }
    // The banner goes as soon as its screens are back on.
    if (!banner.hidden && !state.some((s) => shown.includes(s.id) && s.state === "off")) hide();
    menu?.draw();
  };

  // The Turn back on banner (Sources/Banner/TurnBackOn.swift): after Turn off, 6 s at the foot of the
  // screen you're on, held while the pointer or focus is on it and 2 s after; Esc or × closes it.
  // What it names and when it goes are the app's rules (TurnBackOn, ported in src/playground.mjs).
  let shown: string[] = [], timer = 0, held = false, shownAt = 0;
  const now = () => performance.now() / 1000;
  const arm = (left: number | null) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => held || hide(), (P.bannerHidesAt(shownAt, left) - now()) * 1000);
  };
  const hide = () => { banner.hidden = true; shown = []; clearTimeout(timer); };
  const show = (ids: string[]) => {
    const stillOff = state.filter((s) => s.state === "off").map((s) => s.id);
    shown = P.bannerNamed(banner.hidden ? [] : shown, ids, stillOff);
    $(banner, "b").textContent = P.bannerLine(state.filter((s) => shown.includes(s.id)).map((s) => s.name));
    banner.hidden = false; shownAt = now(); arm(null);
  };
  const leave = () => { held = false; arm(now()); };
  banner.addEventListener("pointerenter", () => (held = true));
  banner.addEventListener("pointerleave", leave);
  banner.addEventListener("focusin", () => (held = true));
  banner.addEventListener("focusout", leave);
  $(banner, ".tbo-on").addEventListener("click", () => tell(P.turnOn(state, shown), "Every screen you turned off is back on."));
  $(banner, ".tbo-x").addEventListener("click", hide);
  // On the page the curtain covers the menu bar too, so a click on it brings the banner back.
  for (const d of mac.querySelectorAll(":scope>.dl,:scope>.dr")) d.addEventListener("click", () => {
    const off = state.filter((x) => x.state === "off").map((x) => x.id);
    if (banner.hidden && off.includes(P.YOU)) show(off);
  });

  // What the visitor did, said once, in the app's own words.
  // The HUD: the screens as they were, then (next frame) as they are now, so its drapes move.
  const hud = $(mac, ".hud");
  let hudTimer = 0;
  const flash = (next: Desk) => {
    const off = next.filter((s) => s.state === "off").length;
    const gone = next.filter((s) => s.state === "gone").length;
    $(hud, ".hud-t").textContent = off ? `${off === 1 ? "1 screen" : `${off} screens`} off` : gone ? `${gone === 1 ? "1 screen" : `${gone} screens`} disconnected` : "Every screen on";
    $(hud, ".hud-sub").textContent = off ? "Their windows are still there. ⌃⌥C brings them back." : gone ? "Your windows moved to the screens still on." : "Every window just where you left it.";
    const wp = mac.querySelector<HTMLImageElement>(".wallpaper .wp.on");
    if (wp?.currentSrc) hud.style.setProperty("--hud-wp", `url("${wp.currentSrc}")`);
    hud.classList.add("on"); clearTimeout(hudTimer); hudTimer = window.setTimeout(() => hud.classList.remove("on"), 2800);
  };
  const tell = (next: Desk, words: string) => {
    const prev = state;
    const turnedOff = next.filter((s, i) => s.state === "off" && state[i].state === "on").map((s) => s.id);
    const blink = next.some((s, i) => (s.state === "gone") !== (state[i].state === "gone"));
    state = next; desk.dataset.tried = "true"; draw(); said.textContent = words;
    if (turnedOff.length) show(turnedOff);
    if (next.some((s, i) => s.state !== prev[i].state)) flash(next);
    if (blink && !reduce.matches) for (const el of [screens, mac]) { el.classList.remove("blink"); void el.offsetWidth; el.classList.add("blink"); }
  };
  const flip = (announce = true) => {
    const next = P.toggleAll(state, you), off = next.filter((s) => s.state !== "on").length;
    tell(next, !announce ? "" : off ? `${off} screens are off. Their windows are still there.` : "Every screen is on.");
  };
  // Follow the Mac: the monitors take the MacBook's brightness as it changes.
  const level = (id: string, v: number, follow: boolean) => {
    for (const s of state) if (s.id === id || (follow && id === P.YOU)) state = P.setBrightness(state, s.id, v);
    draw();
  };

  let menu: { draw(): void; toggle(i: HTMLButtonElement): void; open(i: HTMLButtonElement): void } | null = null, loading: Promise<void> | null = null;
  const load = () => (loading ??= import("../playmenu").then((m) => { menu = m.mount({ into: mac, icon, get: () => state, tell, level }); }));
  const openers = [...mac.querySelectorAll<HTMLButtonElement>("[data-opens-menu]")];
  for (const o of openers) {
    for (const ev of ["pointerenter", "focus", "touchstart"]) o.addEventListener(ev, load, { once: true, passive: true });
    o.addEventListener("click", (e) => { e.stopPropagation(); mac.dataset.opened = ""; load().then(() => menu!.toggle(icon)); });
  }
  draw();
  // The notch plays Quran recitation (src/notch.ts): fetched the first time it's pointed at,
  // focused or tapped, so a page load stays inside the budget; its audio only on play. Once it's
  // here it opens and closes itself; a press that came before it arrived opens it when it does.
  const notch = mac.querySelector<HTMLElement>(".notch")!, notchHit = notch.querySelector<HTMLButtonElement>(".n-hit")!;
  // the closed notch names the surah the visitor last chose (src/notch.ts keeps its name for this)
  try { const n = JSON.parse(localStorage.getItem("curtain-recitation") ?? "{}").name; if (typeof n === "string" && n) notch.querySelector(".n-now")!.textContent = n.slice(0, 40); } catch { /* Al-Fatihah */ }
  type Player = { open(focus?: boolean): void; close(refocus?: boolean): void };
  let player: Player | null = null, playerLoading: Promise<Player> | null = null;
  const loadPlayer = () => (playerLoading ??= import("../notch").then((m) => (player = m.mount(mac, notch))));
  notch.addEventListener("pointerenter", loadPlayer, { once: true, passive: true });
  for (const ev of ["focus", "touchstart"]) notchHit.addEventListener(ev, loadPlayer, { once: true, passive: true });
  notchHit.addEventListener("click", () => { if (!player) loadPlayer().then((p) => p.open(true)); });
  // The rest of the Mac: menus, Dock, wallpapers, look, clock (src/desktop.ts).
  // the Dock's Music opens the player, and closes it if it's open, as clicking an open app's menu
  // extra does on a Mac. A press anywhere else closes the player before the click lands, so whether
  // it was open is read as the press begins. (On a phone, where the notch is hidden, it does nothing.)
  let notchWasOpen = false;
  mac.querySelector("[data-dock=music]")!.addEventListener("pointerdown", () => { notchWasOpen = "open" in notch.dataset; });
  const openNotch = () => {
    const was = notchWasOpen || "open" in notch.dataset; notchWasOpen = false;
    if (notch.offsetParent === null) return;
    if (was) { player?.close(); return; }
    (player ? Promise.resolve(player) : loadPlayer()).then((p) => p.open(true));
  };
  desktop(mac, { repo, brew, openMenu: () => icon.click(), openNotch });
  // The site's header slides in once the Mac has scrolled up out of the window (src/styles/mac/page.css).
  // The site's header comes back once the Mac is gone, or as soon as the hand-off's words have
  // risen over the drapes (owner: that screen had no header, and felt empty).
  let macGone = false, wordsIn = false;
  const past = () => document.documentElement.toggleAttribute("data-past", macGone || wordsIn);
  new IntersectionObserver(([e]) => { macGone = !e.isIntersecting; past(); }, { rootMargin: "-80px 0px 0px 0px" }).observe(mac);
  new IntersectionObserver(([e]) => { wordsIn = e.isIntersecting || e.boundingClientRect.top < 0; past(); }, { rootMargin: "0px 0px -35% 0px" }).observe(document.querySelector(".br-line")!);

  // The stage centred under the header when it's shorter than the window, else its top under the
  // header. Measured from the section, past its padding: the stage itself may be mid-rise (#66).
  const hbar = document.querySelector(".hbar")!, stage = sec.querySelector<HTMLElement>(".keys-in")!;
  const land = () => {
    if (onDesktop) return; // the desktop shows it already
    const top = hbar.getBoundingClientRect().bottom, room = innerHeight - top;
    const at = sec.getBoundingClientRect().top + parseFloat(getComputedStyle(sec).paddingTop), h = stage.offsetHeight;
    const air = Math.max(20, (room - h) / 2);
    scrollTo({ top: scrollY + at - top - air }); // smooth unless reduced motion (html's scroll-behavior)
  };
  let inView = false, onDesktop = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; }).observe(desk);
  new IntersectionObserver(([e]) => { onDesktop = e.isIntersecting; }, { threshold: 0.4 }).observe(mac);
  // the desktop isn't on show once the drapes have closed over it
  new MutationObserver(() => { if ("shut" in mac.dataset) onDesktop = false; }).observe(mac, { attributes: true, attributeFilter: ["data-shut"] });
  // The keyboard close-up (src/components/Desk.astro): a tap presses ⌃, ⌥ and C one after another,
  // as fingers do, and the screens answer as C goes down; the visitor's own keys press them too.
  const key = (k: string, down: boolean) => desk.querySelector<HTMLElement>(`[data-k=${k}]`)!.toggleAttribute("data-down", down);
  const press = () => {
    const order = ["ctrl", "opt", "c"], gap = reduce.matches ? 0 : 90;
    order.forEach((k, i) => setTimeout(() => key(k, true), i * gap));
    setTimeout(() => order.forEach((k) => key(k, false)), 2 * gap + 260);
  };
  btn.addEventListener("click", () => { press(); setTimeout(flip, reduce.matches ? 0 : 180); });
  const physical: Record<string, string> = { ControlLeft: "ctrl", ControlRight: "ctrl", AltLeft: "opt", AltRight: "opt", KeyC: "c" };
  for (const ev of ["keydown", "keyup"] as const) addEventListener(ev, (e) => { const k = physical[e.code]; if (k && inView) key(k, ev === "keydown"); });
  addEventListener("blur", () => { for (const k of ["ctrl", "opt", "c"]) key(k, false); });
  // Click a screen to work on it (owner, #70: "you are here" shouldn't always be the MacBook);
  // click the one you're on to try ⌃⌥C.
  for (const u of screens.querySelectorAll<HTMLButtonElement>(".unit")) u.addEventListener("click", () => {
    const id = u.dataset.unit!, name = state.find((s) => s.id === id)!.name;
    if (id === you) return flip();
    you = id;
    for (const x of screens.querySelectorAll(".unit")) x.setAttribute("aria-pressed", String(x === u));
    if (state.some((s) => s.state !== "on")) tell(P.quit(state), `You’re on the ${name} now, and every screen is back on.`);
    else said.textContent = `You’re on the ${name} now. Press C: the others go dark.`;
  });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !banner.hidden) hide();
    const k = keyFor(e, inView || onDesktop);
    if (!k) return;
    e.preventDefault(); flip();
    if (k === "shortcut") land();
  });
  // Curtain took ⌃⌥C: follow it every time, the section alone under the header (owner, #63).
  // Quietly (no live announcement), since VoiceOver's ⌃⌥ commands look the same.
  const watch = chordWatcher();
  const taken = (e: KeyboardEvent) => {
    if (watch(e) !== "taken") return;
    flip(false);
    real.dataset.now = "true";
    land();
  };
  addEventListener("keydown", taken); addEventListener("keyup", taken);
}
