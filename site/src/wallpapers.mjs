// The Mac desktop's wallpapers (#69). The owner picked these 12 (2026-12-11, second pick) from a
// contact sheet of 45: five photographs from Unsplash, free under the Unsplash License
// (https://unsplash.com/license), and seven public-domain oil paintings from Wikimedia Commons.
// The first is what everyone sees on arrival: the red-lit peak, Alpenglow (owner, #70 round 6;
// it was The Magpie). Blue Ranges and the paintings are for the smaller screens and the desk. All are credited in NOTICE and on the desktop (View › About This Wallpaper).
// scripts/wallpapers.mjs fetches and encodes them. The page loads only the first with it, and each
// next one shortly before its turn (src/desktop.ts).
//
// from: where scripts/wallpapers.mjs fetches it: an Unsplash CDN id or a Commons file name.
// credit: the line under About This Wallpaper; page: where that line links.
// ink: the menu bar's colour on it. macOS draws the menu bar's text white on a dark wallpaper and
// black on a light one. shade: how much the soft darkening along the top deepens, so white text
// reads on it. at: the part of the picture kept in view when the window crops it.

/** Encoded widths: a phone, a laptop, a big or 2× screen. */
export const WIDTHS = Object.freeze([800, 1440, 2560]);

const UNSPLASH = "https://unsplash.com/license";
const photo = (id, name, place, by, from, ink, shade, at, page = UNSPLASH) =>
  ({ id, name, place, by, credit: `Photo by ${by} on Unsplash`, page, from: { unsplash: from }, ink, shade, at });
const art = (id, name, place, by, year, file, ink, shade, at) =>
  ({ id, name, place, by, credit: `${by}, ${year}. Public domain, via Wikimedia Commons`,
    page: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(" ", "_"))}`, from: { commons: file }, ink, shade, at });

export const WALLPAPERS = Object.freeze([
  photo("alpenglow", "Alpenglow", "A peak at sunrise", "Gantavya Bhatt", "photo-1760301269447-fbc82b5a8d14", "light", 0.12, "50% 45%"),
  art("magpie", "The Magpie", "The Magpie, Étretat", "Claude Monet", "1868–69", "Claude Monet - The Magpie - Google Art Project.jpg", "dark", 0, "50% 50%"),
  photo("tatra", "Tatra Dawn", "Kasprowy Wierch, Tatra Mountains", "Tomasz Smal", "photo-1580838368578-2eb2f83a2672", "light", 0.1, "50% 60%", "https://unsplash.com/photos/_HJNQCoXVkU"),
  photo("ranges", "Blue Ranges", "Layered mountain ranges in haze", "Marek Piwnicki", "photo-1778431193202-b0e2345eeab9", "light", 0.3, "50% 50%"),
  photo("snowpeaks", "Snow Peaks", "Snow peaks at sunrise", "damien dufour", "photo-1780664352571-d53c00c5fd12", "light", 0.2, "50% 60%"),
  photo("annapurna", "Annapurna", "Annapurna under the stars", "Daniel Leone", "photo-1485470733090-0aae1788d5af", "light", 0.1, "50% 55%"),
  art("sainteadresse", "Sainte-Adresse", "The Beach at Sainte-Adresse", "Claude Monet", "1867", "Claude Monet - The Beach at Sainte-Adresse - Google Art Project.jpg", "light", 0.36, "50% 40%"),
  art("heron", "Home of the Heron", "The Home of the Heron", "George Inness", "1893", "George Inness - The Home of the Heron - Google Art Project.jpg", "light", 0.15, "50% 50%"),
  art("genoa", "Genoa", "View of Genoa", "Camille Corot", "1834", "Jean-Baptiste-Camille Corot - Vue de Gênes (1834).jpg", "light", 0.32, "50% 50%"),
  art("sierra", "Sierra Nevada", "Among the Sierra Nevada, California", "Albert Bierstadt", "1868", "Albert Bierstadt - Among the Sierra Nevada, California - Google Art Project.jpg", "light", 0.25, "50% 50%"),
  art("hunters", "Hunters in the Snow", "Hunters in the Snow (Winter)", "Pieter Bruegel the Elder", "1565", "Pieter Bruegel the Elder - Hunters in the Snow (Winter) - Google Art Project.jpg", "dark", 0, "50% 50%"),
  art("impression", "Impression, Sunrise", "Impression, Sunrise (Le Havre)", "Claude Monet", "1872", "Monet - Impression, Sunrise.jpg", "light", 0.15, "50% 50%"),
]);

/** A wallpaper other than this one, at random (the desktop shuffles, as macOS can). */
export function after(id, rnd = Math.random) {
  const rest = WALLPAPERS.filter((w) => w.id !== id);
  return rest[Math.floor(rnd() * rest.length) % rest.length].id;
}

/** The srcset for one wallpaper. */
export function srcset(id) {
  return WIDTHS.map((w) => `/wallpapers/${id}-${w}.avif ${w}w`).join(", ");
}
