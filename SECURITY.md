# Security policy

## Supported versions

Only the latest release of Curtain gets fixes. Update with `brew upgrade --cask curtain`.

## Reporting a vulnerability

Please report privately, not in a public issue:
**[Report a vulnerability](https://github.com/saaquiblabs/curtain/security/advisories/new)**
(GitHub's private vulnerability reporting).

Say what you found, the macOS version and Mac model, and how to reproduce it. You'll get a first
reply within 7 days. Once a fix ships, the advisory is published and you're credited unless you'd
rather not be.

## What Curtain touches

So you can judge the risk yourself:

- **Screens only.** Curtain changes brightness (Apple's display APIs, and DDC/CI for external
  monitors) and turns screens off. "Disconnect" uses a private macOS call
  (`CGSConfigureDisplayEnabled`), declared in `Sources/Hardware/Private.swift`.
- **No network.** Curtain makes no network requests, collects no analytics and has no account.
- **Unsigned by Apple.** Curtain is not notarized yet. The Homebrew cask builds it from this
  repository's tagged source on your Mac, so you can read exactly what you run.
