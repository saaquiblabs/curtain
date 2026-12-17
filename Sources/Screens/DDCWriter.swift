// Brightness for monitors that take DDC (#11), off the main thread: their brightness read once
// when they're found, writes queued so only the newest value waiting for each screen is sent
// (slider drags fire far faster than a monitor can take DDC writes), and the first real change
// read back once, because some monitors (and many hubs and adapters) answer DDC reads but ignore
// writes. Screens decides what to do with one that ignores them (`ignored`).

import CoreGraphics
import Foundation

final class DDCWriter {
  /// A monitor didn't take the first real change. Called on the main thread.
  var ignored: ((Screen) -> Void)?

  private let queue = DispatchQueue(label: "curtain.ddc", qos: .userInitiated)
  private var pending: [CGDirectDisplayID: UInt16] = [:]

  /// Reads the monitor's brightness and its range, then shows it on the screen.
  func readAtLaunch(_ screen: Screen) {
    queue.async { [weak screen] in
      guard let screen, let service = screen.ddc, let read = DDC.read(service, command: DDC.brightness) else { return }
      DispatchQueue.main.async {
        screen.ddcMax = read.max
        screen.ddcAtLaunch = read.current
        screen.brightness = Double(read.current) / Double(read.max)
      }
    }
  }

  /// Queues `value` (0 to 1) for the monitor; a newer value replaces one still waiting.
  func write(_ screen: Screen, _ value: Double) {
    guard let service = screen.ddc else { return }
    let id = screen.id, raw = Self.raw(value, of: screen)
    let alreadyQueued = pending[id] != nil
    pending[id] = raw
    guard !alreadyQueued else { return }
    queue.async { [weak self, weak screen] in
      var latest: UInt16?
      DispatchQueue.main.sync { latest = self?.pending[id] }
      while let value = latest {
        DDC.write(service, command: DDC.brightness, value: value)
        var check = false
        DispatchQueue.main.sync { check = screen.map { !$0.ddcVerified && $0.ddcAtLaunch != nil && $0.ddcAtLaunch != value } ?? false }
        if check, let screen { self?.verify(screen, service: service, expected: value) }
        DispatchQueue.main.sync {
          if self?.pending[id] == value { self?.pending[id] = nil; latest = nil } else { latest = self?.pending[id] }
          if screen?.control != .ddc { self?.pending[id] = nil; latest = nil }
        }
      }
    }
  }

  /// Writes `value` now, on this thread: on the way out, when there's no time to queue.
  func writeNow(_ screen: Screen, _ value: Double) {
    guard let service = screen.ddc else { return }
    DDC.write(service, command: DDC.brightness, value: Self.raw(value, of: screen))
  }

  /// The first real change is read back once; if it didn't land, `ignored` hears of it.
  private func verify(_ screen: Screen, service: CFTypeRef, expected: UInt16) {
    usleep(300_000)
    guard let read = DDC.read(service, command: DDC.brightness) else { return }
    DispatchQueue.main.sync {
      if read.current == expected { screen.ddcVerified = true; return }
      ignored?(screen)
    }
  }

  private static func raw(_ value: Double, of screen: Screen) -> UInt16 {
    UInt16((value * Double(screen.ddcMax)).rounded())
  }
}
