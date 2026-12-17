# Everything testable on made-up screens

Curtain's behaviour can't be tested by switching real screens off: a test run would black out
the desk it runs on. So everything that touches the Mac goes through one seam, `Hardware`
(`Sources/Hardware/Hardware.swift`), with two adapters: `MacHardware` for the real displays and
`PreviewHardware` for made-up screens, which touches no display, backlight or setting. The rules
themselves (what may go dark, where the menu goes, which buttons a row has, what a tile previews,
what the banner names) are plain logic with no AppKit, each tested on its own in `Tests/`.

The same made-up screens draw the real menu for `make renders`: every state, light and dark, with
Increase Contrast, plus what VoiceOver reaches in each. Those renders are the pictures in the
README and on the page, so the pictures can't drift from the app.

What this doesn't cover is what macOS does with a real cable, lid or monitor; those are checked
on a real desk before a release.
