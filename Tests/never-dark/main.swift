// Checks Curtain never leaves every screen dark (#29) on made-up screens, through Screens itself:
// a monitor leaving runs what `refresh()` runs after any change (the rule is Sources/Screens/Desk.swift,
// checked on its own in Tests/desk). `make test` builds it with every app source except
// main.swift. Nothing calls Screens.start(), so no display is read, dimmed or rearranged.
// Built with: all

import AppKit

var failures = 0
func expect(_ ok: Bool, _ what: String) {
  if ok { print("ok    \(what)") } else { failures += 1; print("FAIL  \(what)") }
}

func macBook(off: Bool = false) -> Screen {
  .preview(name: "MacBook", isBuiltin: true, control: .apple, brightness: 0.7, blackedOut: off)
}
func lenovo(off: Bool = false, unplugged: Bool = false) -> Screen {
  .preview(name: "L27h-4A", isBuiltin: false, control: .software, brightness: 0.5, blackedOut: off, curtained: unplugged)
}

// Owner's case: pointer on the Lenovo, Turn off the MacBook, then the Lenovo's cable comes out.
do {
  let mac = macBook(off: true)
  let screens = Screens(preview: [mac, lenovo()])
  expect(mac.blackedOut, "the MacBook is turned off while the Lenovo is on")
  screens.replacePreview(with: [mac])
  expect(!mac.blackedOut && !mac.isOff, "Lenovo unplugged: the MacBook is back on")
  expect(!screens.isFading(mac), "…straight away, without the quarter-second fade you'd wait through in the dark")
}

// The same with the Lenovo unplugged by Curtain and the MacBook turned off: nothing visible.
do {
  let mac = macBook(off: true), len = lenovo(unplugged: true)
  let screens = Screens(preview: [mac, lenovo()])
  screens.replacePreview(with: [mac, len])
  expect(!mac.isOff && !len.isOff, "an unplugged and a turned-off screen left: both come back on")
}

// Lid closed: the MacBook goes, only the turned-off Lenovo is left.
do {
  let len = lenovo(off: true)
  let screens = Screens(preview: [macBook(), len])
  screens.replacePreview(with: [len])
  expect(!len.isOff, "lid closed with the Lenovo turned off: the Lenovo comes back on")
}

// A screen still visible: the turned-off one stays off.
do {
  let mac = macBook(off: true), len = lenovo()
  let screens = Screens(preview: [mac, len, lenovo()])
  screens.replacePreview(with: [mac, len])
  expect(mac.blackedOut, "another screen still on: the turned-off MacBook stays off")
}

// Turn off refuses the last screen on by the same rule the greyed-out button shows, on made-up
// screens only: the Mac running the test, and its displays, don't count (PreviewHardware).
do {
  let mac = macBook(), len = lenovo(off: true)
  let screens = Screens(preview: [mac, len])
  expect(!screens.canTurnOff(mac), "the Lenovo turned off: the MacBook's Turn off is greyed out")
  expect(!screens.setQuickOff(mac, off: true) && !mac.isOff, "…and pressing it anyway (⌃⌥C's way) is refused")
  expect(screens.notice == "One screen has to stay on. Turn another screen on first.", "…with the reason")
  expect(screens.canTurnOff(len), "the Lenovo itself can stay off")
}

// The MacBook disconnected (#46), then the Lenovo goes (cable pulled, monitor off, power cut):
// the Mac would have no screen, so the MacBook is reconnected by itself.
do {
  let mac = macBook(), len = lenovo()
  let screens = Screens(preview: [mac, len])
  expect(screens.setCurtain(mac, closed: true) && mac.curtained, "the MacBook can be disconnected while the Lenovo is on")
  expect(screens.notice == Wording.hdrNote(other: "L27h-4A"), "…the first time, with the note about HDR on the monitor")
  expect(!screens.canTurnOff(len), "…then the Lenovo's Turn off and Disconnect are greyed out")
  screens.replacePreview(with: [mac])
  expect(!mac.curtained && !mac.isOff, "the Lenovo unplugged: the MacBook is reconnected by itself")
}

// The HDR note shows once, not at every Disconnect.
do {
  let mac = macBook(), len = lenovo()
  let screens = Screens(preview: [mac, len])
  screens.setCurtain(mac, closed: true)
  screens.setCurtain(mac, closed: false)
  screens.setCurtain(mac, closed: true)
  expect(screens.notice == nil, "the MacBook disconnected a second time: no note")
}

print(failures == 0 ? "all passed" : "\(failures) failed")
if failures > 0 { exit(1) }
