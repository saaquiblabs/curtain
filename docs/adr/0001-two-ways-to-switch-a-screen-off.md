# Two ways to switch a screen off: Turn off and Disconnect

Curtain offers two ways, side by side on every row, because each is the right one for a
different moment. **Turn off** is instant and keeps the desk as it is: the screen fades to black
in a quarter of a second (its colour curve scaled to zero), a black window above everything
takes its clicks, and an Apple screen's backlight goes down. Its windows don't move, and it
undoes cleanly on quit. **Disconnect** asks macOS to treat the screen as unplugged: windows move
to another screen and the monitor itself sleeps, which saves power and suits a longer break, but
macOS rearranges every screen to do it.

Disconnect started as a right-click on Turn off ("Unplug"). On 2026-11-22 (#25, released in
0.5.0 on 2026-11-25) it became its own button, with Reconnect to undo it, because a hidden
right-click wasn't found.

## Considered options

- **Turn off only.** Leaves a monitor lit and drawing power behind the black.
- **Disconnect only.** Moves every window and blinks every screen for something you might undo
  a minute later.

## Consequences

- A Disconnect has to last: macOS reconnects screens on wake, unlock and replug, so Curtain
  disconnects them again, and remembers them across launches to reconnect them if it quit
  without doing so (a crash or force quit).
- Turn off's black window covers Curtain's own menu too, which is why the menu moves
  ([0006](0006-the-way-back-is-where-you-are.md)).
