# Architecture

How Curtain is put together, for someone about to change it. The words (Turn off, Disconnect,
desk map, made-up screens…) are defined in [CONTEXT.md](CONTEXT.md); why things are the way they
are is in [docs/adr/](docs/adr/README.md).

## Bird's eye view

Curtain is one small AppKit and SwiftUI app with no dependencies, built by `swiftc` from a
Makefile ([ADR 0012](docs/adr/0012-swiftc-and-a-makefile.md)). It lives in the menu bar. At its
centre is **Screens**, the one object that knows every screen, its brightness and whether it's
off or disconnected. The menu, the shortcut, the brightness keys and the banner all ask Screens
to act and redraw from what it publishes. Screens checks every action against the **Desk**
rules, and reaches the Mac only through **Hardware**.

```
  menu bar icon ──► MenuController ──► Menu (PopoverView: desk map, rows, switches)
                         │                      │
  ⌃⌥C, brightness keys ──┤                      ▼
  (Keys)                 └──────────────►  Screens  ──asks──►  Desk (the rules, plain logic)
                                              │
                                              ├──► Hardware ──► MacHardware: the real displays
                                              │                 PreviewHardware: made-up screens
                                              ├──► Covers (black windows), DDCWriter (DDC queue)
                                              └──► didTurnOff ──► Turn back on banner
```

## Code map

`Sources/` is in folders by job. Each file starts with a comment saying what it is and what sits
beside it; read that first.

- **`App/`**: start-up. `main.swift` is the entry point (and catches signals so a stopped Curtain
  still brings every screen back); `AppDelegate` starts Screens and Keys, shows the icon and
  restores every screen on quit.
- **`Screens/`**: the heart. `Screens` (every screen, Turn off, Disconnect, brightness, Follow
  the Mac, putting things right after any change to the desk); `Screen` (one screen, observed by
  the views); `Desk` (what may go dark: [ADR 0003](docs/adr/0003-never-dark.md)); `Covers` (the
  black windows over turned-off screens); `DDCWriter` (monitor brightness off the main thread);
  `BrightnessEcho` (which changes macOS reports are news); `DisplayInfo` (names, UUIDs).
- **`Hardware/`**: the Mac's side. `Hardware` is the seam Screens talks through
  ([ADR 0010](docs/adr/0010-made-up-screens.md)); `DDC` and `OSD` are ported from MonitorControl;
  `Private` looks up the undocumented functions at run time
  ([ADR 0002](docs/adr/0002-undocumented-functions-looked-up-at-run-time.md)).
- **`Menu/`**: the menu. `MenuController` opens it under the icon, closes it like a macOS menu and
  moves it while screens change; `MenuRefuge` holds the rules for where it goes
  ([ADR 0006](docs/adr/0006-the-way-back-is-where-you-are.md)); `MenuPanel` is the window;
  `PopoverView`, `ScreenRow`, `Controls` and `Fabric` draw it; `Wording` is everything it says,
  to the eye and to VoiceOver; `RowButtons`, `QuitNote`, `MenuToggle` and `Pointer` are small rules.
- **`DeskMap/`**: the desk map. `DeskLayout` places the tiles from the screens' real arrangement;
  `DeskMap` draws them; `Cloth`, `Stand` and `Wallpaper` are the drapes, the monitor stand and each
  screen's picture; `TilePreview` is what a tile shows while a button is under the pointer.
- **`Banner/`**: the Turn back on banner. `TurnBackOn` decides where, what and how long; `Banner`
  draws it.
- **`Keys/`**: the brightness keys (an event tap, which needs Accessibility), ⌃⌥C, and
  `PermissionAsk`, how Curtain asks for Accessibility.
- **`Theme/`**: the whole look. `Theme` holds every colour, shape, surface and motion; `Fonts`
  registers the bundled typefaces ([ADR 0009](docs/adr/0009-one-look-from-theme.md)).

Beside the app:

- **`Tests/`**: one folder per test, each a plain executable built with only the sources it names
  on its `// Built with:` line. `make test` runs them all, `make test-<name>` one. None touches a
  display.
- **`Tools/`**: `render-menu` draws the real menu from made-up screens (`make renders`);
  `signing-identity.sh` makes the local signing certificate
  ([ADR 0011](docs/adr/0011-built-on-the-users-mac.md)); `app-icon` draws the icon;
  `check-signing.sh` and `measure-power.sh` are for checking a build by hand.
- **`Resources/`**: `Info.plist`, the icon and the fonts with their licences.
- **`site/`**: the page at curtain.saaquiblabs.com, a separate Astro project with its own README.
  It reads `CHANGELOG.md` and the menu's renders from here, ports the Desk rules for its
  playground, and shares the look.
- **`docs/`**: the README's pictures (`docs/pictures.md` says how to redo each), research notes,
  and these decisions.

## Invariants

These hold everywhere; a change that breaks one is a bug, even if it looks like a simplification.

- **Never dark.** No action, and no change to the desk, leaves every screen off or disconnected.
  Any new way to darken a screen asks `Desk` first. Quitting brings every screen back.
- **Only Screens changes a screen.** Views and keys call Screens; they never touch Hardware,
  Covers or DDC themselves.
- **Only Hardware touches the Mac's displays.** Everything above it can run on made-up screens.
- **Rules are plain logic.** Desk, MenuRefuge, RowButtons, TilePreview, TurnBackOn and the like
  import no AppKit or SwiftUI and have their own test. New behaviour goes in a rule like these,
  with a test, and the AppKit side only carries it out.
- **Views read their look from Theme.** `make theme-check` (run by `make renders`) fails if a
  colour, font, radius or duration is written in a view.
- **The renders are the pictures.** README, page and social preview pictures come from
  `make renders`, never from a screenshot.
- **Nothing leaves the Mac** ([ADR 0013](docs/adr/0013-nothing-leaves-the-mac.md)).

## How a Turn off flows

1. A click on Turn off reaches `Screens.setQuickOff`, which asks `Desk` whether another screen you
   can see is left.
2. The screen's colour curve fades to zero; at the end `Covers` puts a black window over it and an
   Apple screen's backlight goes down. The `Screen` is marked off, and the views redraw: the drapes
   close on its row and tile.
3. `didTurnOff` tells the app, which shows the Turn back on banner on the screen you're on. If the
   menu was open on that screen, `MenuController` moves it, and the pointer, to one that's on.
4. On any later change to the desk (a cable, the lid, wake), Screens refreshes and settles: if
   `Desk` says every screen left is dark, all come back at once.

Disconnect follows the same path, but through `Hardware.configure`, with the blink around it
([ADR 0004](docs/adr/0004-blink-around-disconnect.md)), and Screens disconnects the screen again
if macOS brings it back on wake or unlock.

## Checking a change

- `make test`: every logic test, no display touched.
- `make renders`: the real menu in every state, light and dark, in `build/renders`, with what
  VoiceOver reaches in each; it fails if a control loses its name.
- `make run`: builds and opens the app. Desk behaviour (cables, lid, sleep, real monitors) is
  checked here, on a real desk, before a release.
