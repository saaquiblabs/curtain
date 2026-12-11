// The Mac playground under ⌃⌥C (#69): a small desk of three screens that follows Curtain's own
// rules, so the menu on the page does what the app's menu does. Plain data in, new data out; the
// page draws it (index.astro). Ported from the app: which buttons a row offers
// (Sources/RowButtons.swift), the last screen staying on and ⌃⌥C (Screens.swift: canTurnOff,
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

/** Where each screen's tile goes on the desk map (Sources/DeskLayout.swift tiles): one scale for
 * all, the largest that fits the desk in maxW × maxH, neighbours `gap` apart.
 * @param {Rect[]} bounds @returns {Rect[]} */
export function tiles(bounds, maxW, maxH, gap) {
  const minX = Math.min(...bounds.map((r) => r.x)), minY = Math.min(...bounds.map((r) => r.y));
  const before = (r) => [bounds.filter((o) => o.x + o.w <= r.x).length, bounds.filter((o) => o.y + o.h <= r.y).length];
  let scale = Infinity;
  for (const r of bounds) {
    const [gx, gy] = before(r), across = maxW - gx * gap, down = maxH - gy * gap;
    if (across > 0) scale = Math.min(scale, across / (r.x + r.w - minX));
    if (down > 0) scale = Math.min(scale, down / (r.y + r.h - minY));
  }
  return bounds.map((r) => {
    const [gx, gy] = before(r);
    return { x: (r.x - minX) * scale + gx * gap, y: (r.y - minY) * scale + gy * gap, w: r.w * scale, h: r.h * scale };
  });
}

/** How a tile is drawn while a control is pointed at (Sources/TilePreview.swift look): its drapes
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
  return s.builtin ? ["turnOff"] : ["disconnect", "turnOff"];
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
  return s.state === "gone" ? `Disconnected. Its windows moved to ${other(desk, id)}.` : "Off. Its windows are still there, hidden.";
}

/** The desk map, read aloud: "L27h-4A on, MacBook off". */
export function mapLabel(desk) {
  return desk.map((s) => `${s.name} ${s.state === "gone" ? "disconnected" : s.state}`).join(", ");
}

/** The Turn back on banner's line (Wording.bannerLine): "L27h-4A is off", or "2 screens are off". */
export function bannerLine(names) {
  return names.length === 1 ? `${names[0]} is off` : `${names.length} screens are off`;
}

/** The names of the screens that are turned off (not disconnected), left to right. */
export function offNames(desk) {
  return desk.filter((s) => s.state === "off").map((s) => s.name);
}

/** The banner's Turn back on: those screens, if they're still turned off. */
export function turnOn(desk, ids) {
  return desk.map((s) => (ids.includes(s.id) && s.state === "off" ? { ...s, state: "on" } : s));
}
