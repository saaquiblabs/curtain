# Contributing to Curtain

Thank you for helping. The most useful thing anyone can send is a clear bug report: what you did,
what you expected, what happened, your Mac model and macOS version, and the monitors on your desk
and how they're connected. Open one with the
[bug report form](https://github.com/saaquiblabs/curtain/issues/new?template=bug.yml).
Security problems go privately, as [SECURITY.md](SECURITY.md) says.

## Before you change the code

Three short documents explain the app; read them first:

- [CONTEXT.md](CONTEXT.md): the words. The menu's words (Turn off, Disconnect, Follow the Mac…)
  are the ones to use in code, comments and pull requests.
- [ARCHITECTURE.md](ARCHITECTURE.md): where things are, the rules that must always hold (Curtain
  never leaves you without a lit screen), and how a Turn off flows through the code.
- [docs/adr/](docs/adr/README.md): why things are the way they are. If your change goes against a
  decision there, say so in the pull request, or add a new ADR that replaces it.

For anything bigger than a fix, open an issue first so we can agree on it before you write the
code.

## Build and test

You need macOS 13 Ventura or newer and the Xcode Command Line Tools (`xcode-select --install`).
There are no other dependencies.

```bash
make run          # build the app and open it (quits a running Curtain first)
make test         # the logic tests, one per folder in Tests/ (they touch no display)
make test-desk    # just one of them
make renders      # pictures of the real menu from made-up screens, in build/renders
```

The first build makes a self-signed "Curtain Local Signing" certificate in its own keychain, so
the Accessibility permission survives rebuilds.

Every pull request runs `make test`, `make theme-check` and `make app` on macOS on GitHub; the
check has to pass before it's merged.

## Sending a change

- One change per pull request, with a short description of what and why, and how you checked it
  (which screens, which macOS).
- `make test` passes. A fix to the logic comes with a test that fails without it: add a folder
  under `Tests/` (see any test's `// Built with:` line).
- Keep it small and dependency-free: no networking, no analytics, no root. Those promises are in
  the README and SECURITY.md.
- Colours, fonts and timings live only in `Sources/Theme/Theme.swift`; `make theme-check` checks that.
- Say in the pull request what a user will notice. The maintainer writes `CHANGELOG.md` at release.

### Signed commits, merge commits only

- **Every commit must be signed** (GitHub shows it as Verified). `main` only accepts signed
  commits, so an unsigned one blocks the merge. Signing with an SSH key is the quickest way to set
  it up: see GitHub's
  [signing commits](https://docs.github.com/en/authentication/managing-commit-signature-verification/signing-commits)
  guide. If you already pushed unsigned commits, re-sign them with
  `git rebase --exec 'git commit --amend --no-edit -S' main` and push again.
- **Pull requests are merged with a merge commit**, never rebased or squashed: GitHub's rebase
  merge rewrites the commits and drops their signatures. So keep your commits tidy and each one
  meaningful; they land on `main` as they are.

By sending a pull request you agree that your change is released under the MIT licence. Everyone
taking part follows the [code of conduct](CODE_OF_CONDUCT.md).
