// Day or night, switched from the Mac's menu bar (the moon, and the Appearance menu; src/desktop.ts).
// One call, `switchLook(dark)`: the choice is kept by src/theme.mjs (window.curtainTheme), which
// opens the new look in a circle from where the visitor clicked; under it, every colour eases to the
// other look in a ripple, with a soft warm ring of light riding its front (owner, 2026-11-26).
// With Reduce Motion it switches at once.
//
// The ripple and the ring start from the page's top-left corner, where the header's pull switch
// measured from once it was hidden (#70 round 9); kept as it was when the switch was removed.

interface CurtainTheme {
  readonly dark: boolean;
  choose(theme: "light" | "dark"): void;
  readonly system: MediaQueryList;
}

/** The page's look, as src/theme.mjs exposes it; undefined only if its inline script didn't run. */
export const theme = () => (window as unknown as { curtainTheme?: CurtainTheme }).curtainTheme;

const RIPPLE = 290; // ms from the nearest element to the farthest (owner: 10% slower than 260)
const EASE = 420; // ms each element takes
const FROM = { x: 0, y: 0 };

/** Switch the page to night (`true`) or day, and keep the choice. Does nothing if it's already so. */
export function switchLook(dark: boolean) {
  const t = theme();
  if (!t || t.dark === dark) return;
  const apply = () => t.choose(dark ? "dark" : "light");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  const root = document.documentElement;
  const { x, y } = FROM;
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  // What is on screen gets a delay by its distance from the start; the rest needn't wait.
  const delayed: HTMLElement[] = [];
  for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
    const d = Math.min(1, Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) / far);
    el.style.transitionDelay = `${Math.round((dark ? 1 - d : d) * RIPPLE)}ms`;
    delayed.push(el);
  }
  root.classList.add("theming");
  root.style.setProperty("--theming", `${EASE}ms`);
  apply();
  ring(dark, x, y, far);
  setTimeout(() => {
    root.classList.remove("theming");
    for (const el of delayed) el.style.transitionDelay = "";
  }, RIPPLE + EASE + 60);
}

/** The ring of light (site.css .genie): out with the change for day, back in for night. */
function ring(dark: boolean, x: number, y: number, far: number) {
  if (!CSS.registerProperty) return;
  document.querySelector(".genie")?.remove();
  const el = document.createElement("div");
  el.className = "genie";
  el.setAttribute("aria-hidden", "true");
  el.style.setProperty("--gx", `${x}px`);
  el.style.setProperty("--gy", `${y}px`);
  document.body.append(el);
  const out = ["0px", `${Math.ceil(far + 120)}px`];
  const ms = RIPPLE + EASE / 2;
  el.animate([{ "--gr": dark ? out[1] : out[0] } as Keyframe, { "--gr": dark ? out[0] : out[1] } as Keyframe],
    { duration: ms, easing: dark ? "cubic-bezier(.4,0,.8,.6)" : "cubic-bezier(.2,.4,.6,1)", fill: "forwards" });
  el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: ms, fill: "forwards" })
    .finished.finally(() => el.remove());
}
