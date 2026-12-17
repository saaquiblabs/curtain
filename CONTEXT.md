# Curtain

A Mac menu bar app that turns off any screen but the one you're using, and sets real brightness
for every screen. This is the language the app, the menu, the page and the docs share.

## The desk

**Desk**:
Every screen attached to the Mac at one moment, placed as macOS arranges them.
_Avoid_: setup, workspace, layout

**Screen**:
One display Curtain knows about: the MacBook's own or a monitor.
_Avoid_: display (fine for macOS's own word), panel

**MacBook**:
The Mac's built-in screen.
_Avoid_: built-in display, laptop screen, internal display

**Monitor**:
An external screen, on a cable, hub or adapter.
_Avoid_: external display

**Placeholder**:
The empty stand-in display macOS adds when the last real screen goes. It is never a screen.

## Turning screens off and on

**Turn off**:
The screen goes black in a moment, keeps its windows where they are, and ignores clicks until
it's turned on. Curtain undoes it on quit.
_Avoid_: quick off, blackout, black out, sleep

**Turn on**:
Undoes Turn off.

**Disconnect**:
macOS treats the screen as unplugged: its windows move to another screen and it sleeps. Lasts
through sleep and unlock, until Reconnect or quit.
_Avoid_: unplug (its name before 0.5.0), curtain, disable

**Reconnect**:
Undoes Disconnect.

**Off**:
A screen that's turned off. **Disconnected** is a screen that's disconnected. Say which; "dark"
covers both.
_Avoid_: curtained, blacked out, hidden

**Unplugged**:
A screen whose cable is out, or that macOS stopped showing for its own reasons. Not something
Curtain did.

**Never dark**:
The rule that Curtain never leaves you without a screen you can see: the last one can't be
turned off or disconnected, and if every screen left is off or disconnected, all come back.
_Avoid_: safety net, failsafe

**Blink**:
The short fade every screen gets around a Disconnect or Reconnect, so macOS's rearranging reads
as a blink, not a glitch.

**⌃⌥C**:
The one shortcut: turns off every screen but the one under the pointer, and turns them back on.
_Avoid_: hotkey, ⌃⌥⌘C (the old one)

**Turn back on banner**:
The small note that floats on the screen you're on for a few seconds after Turn off, with a
button to undo it.
_Avoid_: toast, notification, HUD

## Brightness

**Apple screen**:
A screen whose backlight macOS sets itself: the MacBook and Apple's own monitors.

**DDC monitor**:
A monitor whose brightness Curtain sets on the monitor itself, over its cable.

**Dimmed in software**:
A monitor that won't take brightness commands, so Curtain darkens its picture instead. Lasts
only while Curtain runs.
_Avoid_: gamma dimming, fake brightness

**Echo**:
A brightness change macOS reports back to Curtain that Curtain made itself a moment ago.

**Brightness keys**:
The keyboard's brightness keys, set to work on the screen under the pointer.

**Follow the Mac**:
Monitors keep in step with the MacBook's brightness.
_Avoid_: sync

## The menu

**Menu**:
What opens from Curtain's icon in the menu bar: the desk map, one row per screen, and the
switches.
_Avoid_: popover, window, panel, dropdown

**Desk map**:
The drawing at the top of the menu: each screen as a small monitor where it really sits on the
desk, with its wallpaper, drapes when it's off, an outline when it's disconnected or unplugged.
_Avoid_: diagram, preview, minimap

**Tile**:
One screen on the desk map.

**Row**:
One screen's card in the menu: its name and state, its buttons and its brightness bar.
_Avoid_: card, cell, item

**Drapes**:
The two pieces of cloth that close from both sides over a screen that's off, on its tile and its
row.
_Avoid_: curtain (that's the app)

**Focus**:
The tile and row under the pointer come forward together; the others step back.
_Avoid_: highlight, selection

**Hover preview**:
What a button would do, shown halfway on its tile while the pointer is on it, never on a real
screen.

**Linen & Dusk**:
Curtain's look, shared by the app, the page and the film: frosted linen with dusk blue by day,
deep graphite with a lighter dusk blue at night.

## Building and checking

**Made-up screens**:
A desk invented for a test or a picture, which touches no real display, backlight or setting.
_Avoid_: mock screens, fake screens

**Renders**:
Pictures of the real menu, drawn from made-up screens.
_Avoid_: screenshots (those are copies of renders kept in the repo)

## Relationships

- A **Desk** has one or more **Screens**; at most one is the **MacBook**.
- Each **Screen** has one **Tile** on the **Desk map** and one **Row** in the **Menu**.
- A **Screen** is on, **Off**, **Disconnected** or **Unplugged**; **Never dark** is checked
  after every change to the **Desk**.
- Each **Screen**'s brightness is set one way: **Apple screen**, **DDC monitor** or **Dimmed in
  software**.

## Flagged ambiguities

- The code still says `blackedOut` for **Off** and `curtained` for **Disconnected**, and its
  comments say "quick off". The menu's words are the canonical ones; the names in code are older.
- "Curtain" is only the app. The cloth over a screen is the **Drapes**.
