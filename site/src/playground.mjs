// The Mac playground under ⌃⌥C (#69): a small desk of three screens that follows Curtain's own
// rules, so the menu on the page does what the app's menu does. Plain data in, new data out; the
// page draws it (src/home/play.ts). Ported from the app: which buttons a row offers
// (Sources/Menu/RowButtons.swift), the last screen staying on and ⌃⌥C (Sources/Screens/Screens.swift: canTurnOff,
// toggleAll, openAll), and every line it says (Wording.swift; tests/playground.test.mjs reads that
// file, so a line here can't drift from the app's).

/** @typedef {"on"|"off"|"gone"} State  gone: disconnected */
/** @typedef {{x:number,y:number,w:number,h:number}} Rect */
/** @typedef {{id:string,name:string,builtin:boolean,brightness:number,state:State,bounds:Rect}} Screen */

/** The lowest a slider goes, as the app's software dimming floor. */
export const MIN = 0.05;

/** Left to right as they sit on the desk; you're working on the MacBook. Bounds are macOS's
 * (CGDisplayBounds, points): two 27-inch monitors either side of a MacBook Air, which sits lower,
 * the right one turned on its side (owner, #70: one landscape, one portrait, so the desk reads). @type {readonly Screen[]} */
export const DESK = Object.freeze([
  { id: "studio", name: "Studio monitor", builtin: false, brightness: 0.6, state: "on", bounds: { x: -2560, y: 0, w: 2560, h: 1440 } },
  { id: "mac", name: "MacBook", builtin: true, brightness: 0.9, state: "on", bounds: { x: 0, y: 198, w: 1710, h: 1112 } },
  { id: "lenovo", name: "L27h-4A", builtin: false, brightness: 0.45, state: "on", bounds: { x: 1710, y: -560, w: 1440, h: 2560 } },
]);

// The map (#70 round 8, owner: "it wastes its space"): the screens as a stack, as they sit on the
// desk, left to right, overlapping; each on its own stand (Lenovo's L-series under a monitor, the
// MacBook on its base: src/devices.ts). A 27-inch monitor is 140 px wide on its side, 116 px tall
// standing up (a little wider than to scale, so its tile reads); the MacBook 108.
export const MAP_W = 340, FLOOR = 124, MAP_H = FLOOR + 16;

/** Where each screen's tile sits on the page's map (src/playmenu.ts), in the desk's order, with how
 * much of its stand shows under it (px) and the stand's unit (src/devices.ts).
 * @param {Desk} desk @returns {(Rect & { stand: number, u: number })[]} */
export function stack(desk) {
  const u = 140 / 1000; // one stand unit (src/devices.ts): a thousandth of a landscape monitor
  const sized = desk.map((s) => {
    const portrait = s.bounds.h > s.bounds.w;
    const w = s.builtin ? 108 : portrait ? Math.round((116 * s.bounds.w) / s.bounds.h * 1.12) : 140;
    const h = s.builtin ? (w * s.bounds.h) / s.bounds.w : portrait ? 116 : (w * s.bounds.h) / s.bounds.w;
    const stand = s.builtin ? 0 : portrait ? 7 : 18; // how much stand shows under the screen, px
    return { w, h, stand };
  });
  const order = desk.map((s, i) => i).sort((a, b) => desk[a].bounds.x - desk[b].bounds.x);
  const xs = [];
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

/** How a tile is drawn while a control is pointed at (Sources/DeskMap/TilePreview.swift look): its drapes
 * (0 open, 1 closed), the monitor (1 drawn, 0 only its outline) and its glow. A preview goes
 * halfway; Quit reaches every tile.
 * @param {Pick<Screen,"state"|"brightness">} s
 * @param {{kind:string,aimed:boolean,value?:number}|null} preview */
export function look(s, preview) {
  const off = s.state === "off", gone = s.state === "gone";
  const l = { closed: off ? 1 : 0, shown: gone ? 0 : 1, brightness: s.brightness };
  if (!preview || !(preview.aimed || preview.kind === "quit")) return l;
  switch (preview.kind) {
    case "turnOff": if (!off && !gone) l.closed = 0.5; break;
    case "turnOn": if (off) l.closed = 0.5; break;
    case "disconnect": if (!gone) l.shown = 0.5; break;
    case "reconnect": if (gone) l.shown = 0.5; break;
    case "brightness": if (!off && !gone) l.brightness = preview.value; break;
    case "quit": if (off) l.closed = 0.5; if (gone) l.shown = 0.5; break;
  }
  return l;
}
export const YOU = "mac";

const isOff = (s) => s.state !== "on";
const with_ = (desk, id, change) => desk.map((s) => (s.id === id ? { ...s, ...change } : s));

/** The row's buttons, left to right (RowButtons.buttons). @param {Pick<Screen,"builtin"|"state">} s */
export function buttons(s) {
  if (s.state === "gone") return ["reconnect"];
  if (s.state === "off") return ["turnOn"];
  return ["disconnect", "turnOff"];
}

/** Some other screen stays on, so you're never left in the dark. */
export function canTurnOff(desk, id) {
  return desk.some((s) => s.id !== id && !isOff(s));
}

/** A row's button pressed. Returns the same desk when the app wouldn't do it. */
export function act(desk, id, kind) {
  const s = desk.find((x) => x.id === id);
  if (!s || !buttons(s).includes(kind)) return desk;
  if ((kind === "turnOff" || kind === "disconnect") && !canTurnOff(desk, id)) return desk;
  const state = { turnOff: "off", disconnect: "gone", turnOn: "on", reconnect: "on" }[kind];
  return with_(desk, id, { state });
}

/** ⌃⌥C: every screen back on if any is off, else every screen but yours off. */
export function toggleAll(desk, keep) {
  if (desk.some(isOff)) return quit(desk);
  return desk.map((s) => (s.id === keep ? s : { ...s, state: "off" }));
}

/** Quit (and ⌃⌥C's way back): every screen on, disconnected ones too. */
export function quit(desk) {
  return desk.map((s) => (isOff(s) ? { ...s, state: "on" } : s));
}

export function setBrightness(desk, id, value) {
  return with_(desk, id, { brightness: Math.max(MIN, Math.min(1, value)) });
}

/** Where each screen's window is: a disconnected monitor's window moves to the first screen on. */
export function windows(desk) {
  const out = Object.fromEntries(desk.map((s) => [s.id, []]));
  const refuge = desk.find((s) => !isOff(s))?.id ?? YOU;
  for (const s of desk) out[s.state === "gone" ? refuge : s.id].push(s.id);
  return out;
}

// What the menu says (Wording.swift).

/** A screen that stays on, where windows go (ScreenRow.otherName). */
function other(desk, id) {
  return desk.find((s) => s.id !== id && !isOff(s))?.name ?? "your other screen";
}

export function summary(desk) {
  const off = desk.filter(isOff).length, total = desk.length;
  return off === 0 ? `${total} screen${total === 1 ? "" : "s"} on` : `${off} of ${total} off`;
}

export function iconLabel(desk) {
  const off = desk.filter(isOff).length;
  return "Curtain, " + (off === 0 ? summary(desk) : `${off} of ${desk.length} screens off`);
}

/** The line under the map while a button is pointed at. */
export function line(desk, id, kind) {
  const s = desk.find((x) => x.id === id), name = s.name, lone = !isOff(s) && !canTurnOff(desk, id);
  switch (kind) {
    case "turnOff": return lone ? `${name} is the only screen on, so it stays on.` : `Turns ${name} black at once. Its windows stay on it.`;
    case "disconnect": return lone ? `${name} is the only screen on, so it stays connected.` : `Disconnects ${name}; windows move to ${other(desk, id)}, screens blink.`;
    case "turnOn": return `Turns ${name} back on, its windows as they were.`;
    case "reconnect": return `Reconnects ${name}. Every screen blinks for a moment.`;
  }
  return "";
}

export function brightnessLine(name, value) {
  return `Sets ${name} to ${Math.round(value * 100)}%.`;
}

export const QUIT_LINE = "Quits Curtain; every screen comes back on.";

/** In place of the slider while a screen is off or disconnected. */
export function offLine(desk, id) {
  const s = desk.find((x) => x.id === id);
  if (s.state === "gone") return s.builtin ? "Disconnected. ⌃⌥C or Reconnect brings it back." : `Disconnected. Its windows moved to ${other(desk, id)}.`;
  return "Off. Its windows are still there, hidden.";
}

/** The desk map, read aloud: "L27h-4A on, MacBook off". */
export function mapLabel(desk) {
  return desk.map((s) => `${s.name} ${s.state === "gone" ? "disconnected" : s.state}`).join(", ");
}

/** The Turn back on banner's line (Wording.bannerLine): "L27h-4A is off", or "2 screens are off". */
export function bannerLine(names) {
  return names.length === 1 ? `${names[0]} is off` : `${names.length} screens are off`;
}

/** How long the banner shows on its own, and stays after the pointer leaves it if that's later,
 * in seconds (TurnBackOn.seconds, .afterPointerLeaves). */
export const BANNER = { seconds: 6, afterPointerLeaves: 2 };

/** The screens the banner names (TurnBackOn.named): the ones just turned off, plus any the banner
 * already showing named that are still off; so two Turn offs in a row are both undone. */
export function bannerNamed(showing, justOff, stillOff) {
  const names = showing.filter((id) => stillOff.includes(id));
  for (const id of justOff) if (!names.includes(id)) names.push(id);
  return names;
}

/** When the banner goes if nothing else ends it (TurnBackOn.hidesAt), in seconds: 6 s after it
 * showed, or 2 s after the pointer left it if that's later. */
export function bannerHidesAt(shownAt, pointerLeftAt) {
  return Math.max(shownAt + BANNER.seconds, (pointerLeftAt ?? -Infinity) + BANNER.afterPointerLeaves);
}

/** The names of the screens that are turned off (not disconnected), left to right. */
export function offNames(desk) {
  return desk.filter((s) => s.state === "off").map((s) => s.name);
}

/** The banner's Turn back on: those screens, if they're still turned off. */
export function turnOn(desk, ids) {
  return desk.map((s) => (ids.includes(s.id) && s.state === "off" ? { ...s, state: "on" } : s));
}
