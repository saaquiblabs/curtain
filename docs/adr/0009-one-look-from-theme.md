# One look, from Theme, shared with the page and the film

Curtain's look is **Linen & Dusk** (chosen on #3, 2026-11-21), and the menu, the page and the
launch film draw the same thing. In the app every colour, font, shape, surface and motion comes
from `Sources/Theme/`; the views read nothing else, and `make theme-check` fails if one does. The
page's colour test compares its tokens with the app's. Change the look in Theme and on the page
together.

The picks it holds, each made by trying them on the real menu or the page:

- **The desk map** (#23, 2026-11-22, in 0.4.0): bezelled monitors with drapes from both sides,
  chosen from four mock-ups. The drapes take 720 ms with a gentle start and a soft landing, slower
  on purpose than everything else in the menu (under 250 ms).
- **Night** (#70, 2026-12-12): deep graphite with a lighter dusk blue, the page's colours. No grain
  on panels; a light from the top instead.
- **Each screen's own wallpaper** on its tile (#70, 2026-12-16, in 0.5.3), where macOS will say
  which picture it is; the dusk gradient otherwise.
- **The launch film's drapes, stand and focus** (#68, in 0.5.5 on 2026-12-17): the drapes'
  cloth is the page's shader, worked out into pictures; one monitor stand everywhere (the page's
  Lenovo L-series stand), with room under a screen for its stand and name so a name never hides
  behind the screen below; the tile and row under the pointer come forward together and the
  others step back; a lone MacBook still gets its map.
