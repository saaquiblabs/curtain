// The Mac desktop's wallpapers (#69): four photographs from Unsplash, free under the Unsplash
// License (https://unsplash.com/license), credited in NOTICE and on the desktop (View › About This
// Wallpaper). scripts/wallpapers.mjs fetches and encodes them; the page shows the first with the
// page and loads the next only shortly before its turn (src/desktop.ts).
//
// ink: the menu bar's colour on it. macOS draws the menu bar's text white on a dark wallpaper and
// black on a light one; the dunes' sky is light, so it's dark there. shade: how much the soft
// darkening along the top (the most the real menu bar shows) deepens, so white text reads on it.
// at: the part of the photo kept in view when the window crops it.

/** Encoded widths: a phone, a laptop, a big or 2× screen. */
export const WIDTHS = Object.freeze([800, 1440, 2560]);

export const WALLPAPERS = Object.freeze([
  { id: "tatra", name: "Tatra Dawn", place: "Kasprowy Wierch, Tatra Mountains", by: "Tomasz Smal",
    page: "https://unsplash.com/photos/_HJNQCoXVkU", cdn: "photo-1580838368578-2eb2f83a2672", ink: "light", shade: 0.1, at: "50% 60%" },
  { id: "westfjords", name: "Westfjords", place: "Westfjords, Iceland", by: "Davide Cantelli",
    page: "https://unsplash.com/photos/H3giJcTw__w", cdn: "photo-1475319122043-5ca9eeceefaf", ink: "light", shade: 0.2, at: "50% 50%" },
  { id: "cliff", name: "Sea Cliff", place: "The Atlantic coast at sunset", by: "Miguel A Amutio",
    page: "https://unsplash.com/photos/RW3KdqPmHrU", cdn: "photo-1794660641664-b5b0c632bacf", ink: "light", shade: 0.34, at: "35% 50%" },
  { id: "sahara", name: "Sahara", place: "Sand dunes, Sahara", by: "Wolfgang Hasselmann",
    page: "https://unsplash.com/photos/pVr6wvUneMk", cdn: "photo-1542401886-65d6c61db217", ink: "dark", shade: 0, at: "50% 70%" },
]);

/** The wallpaper after this one, round. */
export function after(id) {
  const i = WALLPAPERS.findIndex((w) => w.id === id);
  return WALLPAPERS[(i + 1) % WALLPAPERS.length].id;
}

/** The srcset for one wallpaper. */
export function srcset(id) {
  return WIDTHS.map((w) => `/wallpapers/${id}-${w}.avif ${w}w`).join(", ");
}
