// Checks the desk rules (Sources/Screens/Desk.swift, #29) on the cases the page's port shares
// (Tests/desk/cases.json, also run by site/tests/playground.test.mjs), then the app-only ones.
// `make test` builds it with that one source; touches no display.
// Built with: Sources/Screens/Desk.swift

import Foundation

var failures = 0
func expect(_ ok: Bool, _ what: String) {
  if ok { print("ok    \(what)") } else { failures += 1; print("FAIL  \(what)") }
}

struct Spot: Decodable { let id: String; let builtin: Bool; let state: String }
struct Toggle: Decodable { let keep: String; let leaves: [String: String] }
struct Case: Decodable { let what: String; let desk: [Spot]; let canDarken: [String: Bool]?; let toggle: Toggle?; let mustTurnAllOn: Bool? }
struct Table: Decodable { let cases: [Case] }

let url = URL(fileURLWithPath: #filePath).deletingLastPathComponent().appendingPathComponent("cases.json")
let table = try JSONDecoder().decode(Table.self, from: Data(contentsOf: url))

for c in table.cases {
  let number = Dictionary(uniqueKeysWithValues: c.desk.enumerated().map { ($1.id, UInt32($0 + 1)) })
  let desk = Desk(
    seats: c.desk.map { Desk.Seat(id: number[$0.id]!, uuid: $0.id, isBuiltin: $0.builtin, blackedOut: $0.state == "off", curtained: $0.state == "gone") },
    shown: Set(c.desk.filter { $0.state != "gone" }.map { number[$0.id]! }))
  for (id, want) in c.canDarken ?? [:] {
    expect(desk.canDarken(number[id]!) == want, "\(c.what): \(id) \(want ? "can" : "can't") be darkened")
  }
  if let t = c.toggle {
    var states = Dictionary(uniqueKeysWithValues: c.desk.map { ($0.id, $0.state) })
    switch desk.toggle(keep: number[t.keep]) {
    case .turnAllOn: for k in states.keys { states[k] = "on" }
    case .turnOff(let ids): for (k, n) in number where ids.contains(n) { states[k] = "off" }
    }
    expect(states == t.leaves, "\(c.what): the shortcut leaves \(t.leaves) (got \(states))")
  }
  if let m = c.mustTurnAllOn { expect(desk.mustTurnAllOn == m, "\(c.what): \(m ? "" : "not ")everything back on") }
}

// App only: what macOS shows counts. A screen that just left (its cable out, before Curtain's list
// catches up) isn't one you can see, so it doesn't let the last one go dark.
let mac = Desk.Seat(id: 1, uuid: "mac", isBuiltin: true, blackedOut: false, curtained: false)
let lenovo = Desk.Seat(id: 2, uuid: "lenovo", isBuiltin: false, blackedOut: false, curtained: false)
expect(!Desk(seats: [mac, lenovo], shown: [1]).canDarken(1), "the Lenovo listed but no longer shown by macOS: the MacBook can't be turned off")
expect(Desk(seats: [mac, lenovo], shown: [1, 2]).canDarken(1), "both shown: it can")
expect(!Desk(seats: [mac, lenovo], shown: []).mustTurnAllOn, "display sleep (nothing shown, nothing turned off): nothing is turned back on")
expect(!Desk(seats: [], shown: []).mustTurnAllOn, "no screen at all: nothing to turn on")
expect(Desk(seats: [mac, lenovo], shown: [1, 2]).toggle(keep: 99) == .turnOff([2]), "the pointer on a screen Curtain doesn't list: the MacBook is kept")

// Disconnected again after wake: only if a screen you didn't disconnect stays on.
var plugged = lenovo; plugged.uuid = "lenovo"
expect(Desk(seats: [mac, plugged], shown: [1, 2]).toDisconnectAgain(wanted: ["lenovo"]) == [2], "macOS plugged the Lenovo back in at wake: disconnect it again")
var macOff = mac; macOff.blackedOut = true
expect(Desk(seats: [macOff, plugged], shown: [1, 2]).toDisconnectAgain(wanted: ["lenovo"]).isEmpty, "…not if the MacBook is turned off: the Lenovo is all you can see")

// The MacBook disconnected (#46): it comes back by itself the moment it's all that's left, and is
// disconnected again after wake only once another screen is on AND shown by macOS, so a monitor
// that's slow to wake (or gone) never leaves the Mac with no screen.
var macGone = mac; macGone.curtained = true
expect(Desk(seats: [macGone], shown: []).mustTurnAllOn, "the MacBook disconnected and the Lenovo gone: the MacBook comes back")
var macBack = mac; macBack.uuid = "mac"
expect(Desk(seats: [macBack, lenovo], shown: [1, 2]).toDisconnectAgain(wanted: ["mac"]) == [1], "macOS plugged the MacBook back in at wake, the Lenovo shown: disconnect it again")
expect(Desk(seats: [macBack, lenovo], shown: [1]).toDisconnectAgain(wanted: ["mac"]).isEmpty, "…not while the Lenovo isn't shown yet: the MacBook stays on until it is")

expect(Desk.isPlaceholder(vendor: 0x756e6b6e, model: 0x76697274), "macOS's stand-in display (vendor 'unkn', model 'virt') isn't a screen")
expect(!Desk.isPlaceholder(vendor: 0x30ae, model: 0x66f5), "a Lenovo monitor is")
expect(!Desk.isPlaceholder(vendor: 0x610, model: 0xa04d), "the MacBook is")

print(failures == 0 ? "all passed" : "\(failures) failed")
if failures > 0 { exit(1) }
