// The rules for what Curtain may darken (#29: never leave every screen dark), on a snapshot of the
// desk. Plain logic, tested in `make test` (Tests/desk), with the page's port (site/src/playground.mjs)
// checked against the same cases (Tests/desk/cases.json). Screens takes a snapshot, asks, and acts.
//
// Two questions, answered differently on purpose:
// - May this be darkened (Turn off, Disconnect, the button greyed out)? Only if another screen you
//   can see is left: on in Curtain's list AND shown by macOS right now. Both, so a screen that just
//   left (its cable out, before the list catches up) never counts as the one keeping you in the light.
// - Must everything come back on? When every screen left is turned off or unplugged. Only Curtain's
//   own off states count here: macOS hiding a screen for its own reasons (display sleep) is not a
//   reason to undo what you turned off.

struct Desk: Equatable {
  struct Seat: Equatable {
    var id: UInt32
    var uuid: String
    var isBuiltin: Bool
    /// Turned off: black and covered, still connected.
    var blackedOut: Bool
    /// Disconnected: macOS treats it as unplugged.
    var curtained: Bool
    var isOff: Bool { blackedOut || curtained }
  }

  var seats: [Seat]
  /// The displays macOS shows right now (its active list).
  var shown: Set<UInt32>

  /// macOS's stand-in display (#46): when the last real screen goes (the monitor's cable out with
  /// the MacBook disconnected), WindowServer adds a virtual display, vendor 'unkn', model 'virt'
  /// (its log, 2026-12-12), and makes it main. It shows nothing, so it's never one of Curtain's
  /// screens: counted as on, it kept the MacBook disconnected with nothing to see.
  static func isPlaceholder(vendor: UInt32, model: UInt32) -> Bool {
    vendor == 0x756e_6b6e && model == 0x7669_7274 // "unkn", "virt"
  }

  /// A screen you can see: on, and shown.
  func canSee(_ seat: Seat) -> Bool { !seat.isOff && shown.contains(seat.id) }

  /// Whether the screen `id` may be darkened: another screen you can see is left.
  func canDarken(_ id: UInt32) -> Bool {
    seats.contains { $0.id != id && canSee($0) }
  }

  /// Every screen left is turned off or unplugged: all of them come back on.
  var mustTurnAllOn: Bool {
    !seats.isEmpty && seats.allSatisfy(\.isOff)
  }

  enum Toggle: Equatable {
    case turnAllOn
    case turnOff([UInt32])
  }

  /// ⌃⌥C: every screen back on if any is off; otherwise every screen but the one you're working
  /// on (`keep`, the one under the pointer), else the MacBook, else the first, is turned off.
  func toggle(keep: UInt32?) -> Toggle {
    if seats.contains(where: \.isOff) { return .turnAllOn }
    let kept = keep.flatMap { k in seats.first { $0.id == k } } ?? seats.first(where: \.isBuiltin) ?? seats.first
    return .turnOff(seats.filter { $0.id != kept?.id }.map(\.id))
  }

  /// Screens macOS plugged back in (wake, unlock, replug) that you had disconnected (`wanted`, by
  /// UUID): disconnect them again, but only if a screen you didn't disconnect stays on. The MacBook
  /// (#46) only once that screen is one you can see (shown by macOS too): a monitor slow to wake,
  /// or gone, must never leave the Mac with no screen. It's asked again at the next change.
  func toDisconnectAgain(wanted: Set<String>) -> [UInt32] {
    let on = seats.filter { !$0.curtained }
    let keepers = on.filter { !wanted.contains($0.uuid) && !$0.blackedOut }
    guard !keepers.isEmpty else { return [] }
    let seen = keepers.contains(where: canSee)
    return on.filter { wanted.contains($0.uuid) && (seen || !$0.isBuiltin) }.map(\.id)
  }
}
