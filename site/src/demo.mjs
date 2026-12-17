// The try-it desk under ⌃⌥C (#63): which key presses play it.
// ⌃⌥C plays it from anywhere and brings the desk into view, but only when Curtain isn't running:
// Curtain takes ⌃⌥C system-wide, so then the page never sees it (and can't tell). C alone, a key
// only the page uses, plays it whenever the desk is on screen, so it always works.

/** @param {{code:string,ctrlKey:boolean,altKey:boolean,metaKey:boolean,shiftKey:boolean,repeat:boolean,target:any}} e */
export function keyFor(e, deskInView) {
  if (e.code !== "KeyC" || e.repeat || e.metaKey || e.shiftKey) return null;
  if (e.ctrlKey && e.altKey) return "shortcut";
  if (e.ctrlKey || e.altKey || !deskInView) return null;
  const t = e.target;
  if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return null;
  return "play";
}

// Curtain registers ⌃⌥C as a system hot key: macOS hands it the C, but the page still sees ⌃ and ⌥
// go down and up. Both held, let go within a moment, no other key seen between: Curtain took it.
// (VoiceOver's own ⌃⌥ commands look the same; the page answers those gently, see src/home/play.ts.)
const HELD_MAX_MS = 1500;

/** Feed it every keydown and keyup; it returns "taken" on the keyup that ends a ⌃⌥ press with no C. */
export function chordWatcher() {
  let start = -1, both = false, spoiled = false;
  return (e) => {
    const mod = e.key === "Control" || e.key === "Alt";
    if (e.type === "keydown") {
      if (!mod) { if (start >= 0) spoiled = true; return null; }
      if (start < 0) { start = e.timeStamp; both = false; spoiled = false; }
      if (e.ctrlKey && e.altKey) both = true;
      if (e.metaKey || e.shiftKey) spoiled = true;
      return null;
    }
    if (e.type !== "keyup" || !mod || start < 0 || e.ctrlKey || e.altKey) return null; // a key still held
    const taken = both && !spoiled && e.timeStamp - start <= HELD_MAX_MS;
    start = -1;
    return taken ? "taken" : null;
  };
}
