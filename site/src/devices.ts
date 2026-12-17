// Devices drawn as product shots (#70 round 8; the MacBook in Sky Blue, the owner's own, round 9), traced from measurements of the references in
// .references/70-desk/ (study only: no Apple or Lenovo picture is used, every shape is ours).
//
// MacBook Air, straight on (target-macbook-air-front-3.png, measured pixel by pixel): one SVG frame
// that sits over the screen. Its units are the target's pixels, the base 979 wide:
//   lid 836 wide (x 72–908), a 2-px aluminium rim; the screen 802 × 519 at (89, 17), its top corners
//   round; the notch 84 wide, part of the bezel, as tall as the menu bar (to y 32), its camera inside;
//   12 of black under the screen, a 21-px hinge band; the base 979 × 22, lit on its top edge and
//   darkest 60% down; the thumb notch 156 wide, 10 deep, brighter than the lip around it (its
//   scoop faces up into the light); two dark rubber feet 55 wide, 44 in from each end, standing
//   7 below the base, 60 wide, a faint lit lower edge: on every MacBook, there but quiet (round 9,
//   owner: "a strike a balance", about a fifth more than the first feet, not in your face).
// Lenovo L-series stand, straight on (target-monitor-stand-lenovo.png): a flat foot 45% of the
//   monitor's width with a lighter top face and a raised hub; the arm, a U-frame, seen as two bars.

/** Where the screen sits inside the MacBook's frame, as fractions of the frame (left, top, width, height). */
export const MAC = { w: 979, h: 600, scr: { x: 89, y: 17, w: 802, h: 519 }, notch: { w: 84, h: 15 } } as const;
export const macScreenBox = {
  left: `${((MAC.scr.x / MAC.w) * 100).toFixed(3)}%`,
  top: `${((MAC.scr.y / MAC.h) * 100).toFixed(3)}%`,
  width: `${((MAC.scr.w / MAC.w) * 100).toFixed(3)}%`,
  height: `${((MAC.scr.h / MAC.h) * 100).toFixed(3)}%`,
};

/** The rubber feet, under the base's two ends: dark pads that stand clear of its lower edge. */
const feet = (fill: string) =>
  [42, 877].map((x) => `<rect x="${x}" y="586" width="60" height="12" rx="4" fill="url(#${fill})"/><path d="M${x + 5} 597.2H${x + 55}" stroke="#8C98A2" stroke-opacity=".35" stroke-width="1" stroke-linecap="round"/>`).join("");

/** The MacBook's colours, named by `g`. */
function macPaint(g: (n: string) => string): string {
  return `<linearGradient id="${g("rim")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E6A74"/><stop offset=".5" stop-color="#4A555E"/><stop offset="1" stop-color="#3C454D"/></linearGradient>
    <linearGradient id="${g("hinge")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#262628"/><stop offset=".55" stop-color="#1A1A1B"/><stop offset="1" stop-color="#0E0E0F"/></linearGradient>
    <linearGradient id="${g("base")}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#5E6A73"/><stop offset=".05" stop-color="#E4ECF2"/><stop offset=".1" stop-color="#CCD7DF"/><stop offset=".28" stop-color="#C7D2DC"/>
      <stop offset=".45" stop-color="#B5C2CB"/><stop offset=".62" stop-color="#7D8992"/><stop offset=".7" stop-color="#758189"/><stop offset=".82" stop-color="#97A5AE"/><stop offset="1" stop-color="#A8B6BF"/></linearGradient>
    <linearGradient id="${g("ends")}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".025" stop-color="#000" stop-opacity="0"/><stop offset=".975" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
    <linearGradient id="${g("thumb")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E9BA4"/><stop offset=".22" stop-color="#E6EEF3"/><stop offset=".8" stop-color="#DCE5EB"/><stop offset="1" stop-color="#B9C6CF"/></linearGradient>
    <linearGradient id="${g("foot")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1D1E21"/><stop offset=".55" stop-color="#2E3034"/><stop offset="1" stop-color="#24262A"/></linearGradient>
    <radialGradient id="${g("shadow")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#14181F" stop-opacity=".28"/><stop offset="1" stop-color="#14181F" stop-opacity="0"/></radialGradient>`;
}

/** The MacBook's frame: bezel (with the screen cut out, notch and all), rim, hinge, base, feet.
 * `id` keeps gradient ids unique when the page draws more than one. */
export function macbookSVG(id: string, shared = false): string {
  const g = (n: string) => `${id}-${n}`;
  const c = (n: string) => (shared ? `mac-${n}` : g(n)); // `shared`: as lenovoStandSVG's
  // the screen's opening: round top corners, the notch coming down from the bezel with small
  // concave fillets where it meets it, square at the bottom (the chin is straight)
  const hole = "M89 536V29Q89 17 101 17H443Q448 17 448 22V24Q448 32 456 32H524Q532 32 532 24V22Q532 17 537 17H879Q891 17 891 29V536Z";
  const lid = "M72 569V24Q72 0 96 0H884Q908 0 908 24V569Z";
  return `<svg viewBox="0 0 ${MAC.w} ${MAC.h}" aria-hidden="true" focusable="false">
  <defs>${shared ? "" : macPaint(g)}</defs>
  <ellipse cx="489.5" cy="599" rx="470" ry="7" fill="url(#${c("shadow")})"/>
  <path d="${lid}${hole}" fill="url(#${c("rim")})" fill-rule="evenodd"/>
  <path d="M74 569V25Q74 2 97 2H883Q906 2 906 25V569Z${hole}" fill="#202022" fill-rule="evenodd"/>
  <path d="M75.5 569V26Q75.5 3.5 98 3.5H882Q904.5 3.5 904.5 26V569Z${hole}" fill="#070708" fill-rule="evenodd"/>
  <rect x="75.5" y="548" width="829" height="21" fill="url(#${c("hinge")})"/>
  <circle cx="490" cy="17.5" r="4.2" fill="#0F1014"/><circle cx="490" cy="17.5" r="2.4" fill="#1B2030"/><circle cx="489.2" cy="16.7" r=".8" fill="#4E5D80"/>
  ${feet(c("foot"))}
  <path d="M0 569H979V583Q979 591 971 591H8Q0 591 0 583Z" fill="url(#${c("base")})"/>
  <path d="M0 569H979V583Q979 591 971 591H8Q0 591 0 583Z" fill="url(#${c("ends")})"/>
  <path d="M411.5 569.6C419 569.6 421 579.4 431 579.4H548C558 579.4 560 569.6 567.5 569.6Z" fill="url(#${c("thumb")})"/>
  <path d="M411.5 569.6C419 569.6 421 579.4 431 579.4H548C558 579.4 560 569.6 567.5 569.6" fill="none" stroke="#6F7C86" stroke-opacity=".7" stroke-width=".9"/>
</svg>`;
}

/** The stand's colours (gradients, the rib pattern, the shadow), named by `g`. */
function standPaint(g: (n: string) => string): string {
  return (
    `<linearGradient id="${g("bar")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B3B7BD"/><stop offset=".14" stop-color="#E7E9EC"/><stop offset=".86" stop-color="#E2E4E7"/><stop offset="1" stop-color="#ADB1B7"/></linearGradient>` +
    `<linearGradient id="${g("shade")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".25" stop-color="#000" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${g("top")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D5D8DC"/><stop offset="1" stop-color="#F3F4F5"/></linearGradient>` +
    `<linearGradient id="${g("front")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FAFAFB"/><stop offset=".18" stop-color="#E1E3E6"/><stop offset=".75" stop-color="#C9CCD0"/><stop offset="1" stop-color="#B2B6BB"/></linearGradient>` +
    `<linearGradient id="${g("hub")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C3C6CB"/><stop offset=".4" stop-color="#ECEDEF"/><stop offset="1" stop-color="#C0C3C8"/></linearGradient>` +
    `<pattern id="${g("rib")}" width="5" height="10" patternUnits="userSpaceOnUse"><rect width="2" height="10" fill="#000" fill-opacity=".018"/></pattern>` +
    `<radialGradient id="${g("shadow")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#14181F" stop-opacity=".3"/><stop offset="1" stop-color="#14181F" stop-opacity="0"/></radialGradient>` +
    `<linearGradient id="${g("litX")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".22" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>` +
    `<linearGradient id="${g("litY")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".12" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>`
  );
}

/** The stand's and the MacBook's colours once for the page (Base.astro), for the drawings made with
 * `shared` (lenovoStandSVG, macbookSVG, macLidSVG, macBaseSVG). */
export const paintSVG = () =>
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>${standPaint((n) => `stand-${n}`)}${macPaint((n) => `mac-${n}`)}</defs></svg>`;

/** Lenovo's L-series stand, straight on, in units where the landscape monitor is 1000 wide.
 * `drop`: how far the foot's front edge sits below the monitor's bottom edge, in those units. */
export function lenovoStandSVG(id: string, drop: number, shared = false): string {
  // `shared`: the page carries the stand's colours once (standPaintSVG, in Base.astro), so a page
  // with four stands doesn't ship four copies of them; the live menu's stands, drawn on the fly,
  // bring their own.
  const g = (n: string) => `${id}-${n}`;
  const c = (n: string) => (shared ? `stand-${n}` : g(n));
  const W = 470, foot = 48, top = drop - foot; // foot: 470 wide, 48 tall (22 of top face, 26 of front)
  const H = drop + 14;
  const cx = W / 2;
  // Each face is drawn once (in defs) and laid down by <use>: its own fill, then the film's light
  // over it (owner, #68: one stand everywhere, the film's): litX, a key light from the left falling
  // off to the right, and litY, a lit top edge. Comments stay here, out of the page's bytes.
  const lit = (face: string, fill: string) =>
    `<use href="#${g(face)}" fill="url(#${c(fill)})"/><use href="#${g(face)}" fill="url(#${c("litX")})"/><use href="#${g(face)}" fill="url(#${c("litY")})"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false"><defs>` +
    (shared ? "" : standPaint(g)) +
    // the arm (a U-frame, seen as two bars with air between); the foot's top face (narrower at the
    // back); the raised hub the arm goes into; the foot's front face
    `<rect id="${g("armL")}" x="${cx - 46}" y="0" width="24" height="${top + 10}"/><rect id="${g("armR")}" x="${cx + 22}" y="0" width="24" height="${top + 10}"/>` +
    `<path id="${g("ftop")}" d="M14 ${top}H${W - 14}L${W} ${top + 22}H0Z"/>` +
    `<path id="${g("fhub")}" d="M${cx - 62} ${top + 9}Q${cx - 62} ${top - 6} ${cx - 50} ${top - 6}H${cx + 50}Q${cx + 62} ${top - 6} ${cx + 62} ${top + 9}V${top + 14}H${cx - 62}Z"/>` +
    `<path id="${g("ffront")}" d="M0 ${top + 22}H${W}V${drop - 7}Q${W} ${drop} ${W - 7} ${drop}H7Q0 ${drop} 0 ${drop - 7}Z"/>` +
    `</defs>` +
    `<ellipse cx="${cx}" cy="${drop + 2}" rx="${W * 0.56}" ry="11" fill="url(#${c("shadow")})"/>` +
    // the hinge block, under the screen
    `<rect x="${cx - 62}" y="-4" width="124" height="20" rx="4" fill="#B9BDC2"/>` +
    lit("armL", "bar") + lit("armR", "bar") +
    `<rect x="${cx - 46}" y="0" width="92" height="${Math.min(60, top)}" fill="url(#${c("shade")})"/>` +
    lit("ftop", "top") + `<use href="#${g("ftop")}" fill="url(#${c("rib")})"/>` +
    lit("fhub", "hub") + lit("ffront", "front") +
    `<path d="M1 ${top + 22.5}H${W - 1}" stroke="#fff" stroke-opacity=".85" stroke-width="1.2"/></svg>`;
}

// The giant MacBook (src/components/Laptop.astro) closes its lid, so it needs the frame in parts:
// the lid (x 72–908, y 0–569 of the frame: rim, bezel, notch, camera, hinge band), turned in 3D;
// the open base under it (y 569–600); and the MacBook shut, seen straight on
// (target-lid-closed-front-3.png): the lid's edge on the base, a dark seam between, the thumb notch
// a dark slot, the feet under it.
export const LID = { x: 72, w: 836, h: 569 } as const;

/** The lid alone, in its own units (836 × 569): the screen opening at (17, 17), 802 × 519. */
export function macLidSVG(id: string, shared = false): string {
  const svg = macbookSVG(id, shared);
  const defs = svg.slice(svg.indexOf("<defs>"), svg.indexOf("</defs>") + 7);
  const body = svg.slice(svg.indexOf("</defs>") + 7, svg.indexOf('<rect x="44"'))
    .replace(/<ellipse[^>]*\/>/, "");
  return `<svg viewBox="${LID.x} 0 ${LID.w} ${LID.h}" aria-hidden="true" focusable="false">${defs}${body}</svg>`;
}

/** The open base alone: 979 × 31 (its top edge is the lid's hinge line). */
export function macBaseSVG(id: string, shared = false): string {
  const svg = macbookSVG(id, shared);
  const defs = svg.slice(svg.indexOf("<defs>"), svg.indexOf("</defs>") + 7);
  const body = svg.slice(svg.indexOf('<rect x="44"'), svg.indexOf("</svg>"));
  const shadow = (svg.match(/<ellipse[^>]*\/>/) ?? [""])[0];
  return `<svg viewBox="0 569 ${MAC.w} 31" aria-hidden="true" focusable="false">${defs}${shadow}${body}</svg>`;
}

