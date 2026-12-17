# swiftc and a Makefile, no SwiftPM or Xcode project

Curtain is built by calling `swiftc` on every file in `Sources/` from a Makefile. It needs only
Apple's Command Line Tools, which is what Homebrew can count on finding on a user's Mac
([0011](0011-built-on-the-users-mac.md)), and the Makefile also makes the bundle, signs it, runs
the tests and draws the renders. Kept on 2026-12-17 (#70) when the code was reorganised for open
source.

Each test in `Tests/<name>/main.swift` names the sources it's built with on a `// Built with:`
line, and `make test` finds every folder, so a new test needs no Makefile change.

## Considered options

- **SwiftPM.** Would give modules and `swift test`, but not the app bundle, signing or renders,
  which would still need a script beside it: two build systems instead of one.
- **An Xcode project.** Needs Xcode to build, which Homebrew users don't have.
