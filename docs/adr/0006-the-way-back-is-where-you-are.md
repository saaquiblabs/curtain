# The way back is where you are: the menu moves, the banner follows

After Turn off or Disconnect, the way to undo it must be on a screen you can see, under your hand.

- **The menu moves.** Turn off's black window covers everything, Curtain's menu included, so a
  menu open on a screen being turned off moves, still open, to a screen that's on, and the
  pointer goes with it (#8, 2026-11-21; the pointer fixed in #29). The menu is Curtain's own
  panel, not an `NSPopover`, so it can move, and so it always opens fully on screen even when a
  menu bar manager has moved the icon.
- **It keeps its place under the icon.** Kept as a distance from the screen's right edge, not a
  fraction across it: menu bar icons sit the same distance from the right on every screen. The
  fraction, the first take, put a menu from the right of a wide monitor at the far right of the
  MacBook, away from the icon (2026-11-25, #25, released in 0.5.1). It is placed again once
  macOS has finished laying the screens out, since a returning monitor first comes back at a
  temporary place (Reconnect had left it in the middle of the monitor).
- **The pointer keeps its spot on the menu,** and Reconnect brings both back where they were
  (#25). The menu stays open while macOS takes focus during the change: that isn't you moving on.
- **A banner, after Turn off.** The Turn back on banner floats on the screen you're on for about
  6 s, even if the menu closes; Esc or its × closes it, and since the test on the real desk it can
  be dragged anywhere (2026-11-25, #27, released in 0.5.0).
