# Never leave every screen dark

Curtain must never leave you without a screen you can see. Turn off and Disconnect refused to
darken the last screen from the start, but on 2026-11-22 a screen leaving on its own (the other
monitor's cable pulled while the MacBook was off) left the MacBook black with nothing to click
(#29, fixed in 0.3.1). So the rule became two questions, answered on purpose by different tests,
in one place (`Sources/Screens/Desk.swift`):

- **May this screen be darkened?** Only if another screen you can see is left: on in Curtain's
  list *and* shown by macOS right now, so a screen whose cable just came out never counts.
- **Must everything come back?** After every change to the desk (cable, lid, wake, unlock), if
  every screen left is off or disconnected. Only Curtain's own states count: macOS sleeping a
  display is not a reason to undo what you chose.

The stand-in display macOS adds when the last real screen goes is never counted as a screen
(found on 2026-12-12, #46). Quitting, for any reason including a signal, brings every screen back.

The page's playground runs a port of the same rules, checked against the same cases
(`Tests/desk/cases.json`): change both together.
