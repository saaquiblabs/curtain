# Decisions

Why Curtain is built the way it is: one short record per decision that would be costly to undo
and that a reader might otherwise "fix". The words are the ones in [CONTEXT.md](../../CONTEXT.md);
the shape of the code is in [ARCHITECTURE.md](../../ARCHITECTURE.md). A decision that changes
gets a new record, and the old one says which replaced it.

| # | Decision | Decided |
|---|---|---|
| [0001](0001-two-ways-to-switch-a-screen-off.md) | Two ways to switch a screen off: Turn off and Disconnect | 2026-11-21, #25 |
| [0002](0002-undocumented-functions-looked-up-at-run-time.md) | Undocumented display functions, looked up at run time | 2026-11-21 |
| [0003](0003-never-dark.md) | Never leave every screen dark | 2026-11-22, #29 |
| [0004](0004-blink-around-disconnect.md) | A 0.15 s blink around Disconnect and Reconnect | 2026-11-22, #22 |
| [0005](0005-brightness-three-ways.md) | Brightness three ways: Apple screen, DDC, software | 2026-11-21, #11, #12 |
| [0006](0006-the-way-back-is-where-you-are.md) | The way back is where you are: the menu moves, the banner follows | 2026-11-21 to 2026-11-25, #8, #25, #27 |
| [0007](0007-control-option-c.md) | ⌃⌥C, the one shortcut | 2026-11-22, #6 |
| [0008](0008-disconnect-for-the-macbook.md) | Disconnect for the MacBook too | 2026-12-13, #46 |
| [0009](0009-one-look-from-theme.md) | One look, from Theme, shared with the page and the film | 2026-11-21 to 2026-12-17, #3, #23, #68, #70 |
| [0010](0010-made-up-screens.md) | Everything testable on made-up screens | 2026-11-21 |
| [0011](0011-built-on-the-users-mac.md) | Built on the user's Mac by Homebrew, signed with a local certificate | 2026-11-22, #11, #37 |
| [0012](0012-swiftc-and-a-makefile.md) | swiftc and a Makefile, no SwiftPM or Xcode project | 2026-12-17, #70 |
| [0013](0013-nothing-leaves-the-mac.md) | Nothing leaves the Mac | 2026-11-21 |
