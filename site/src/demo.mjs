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
