# Built on the user's Mac by Homebrew, signed with a local certificate

Curtain isn't notarized, and a downloaded, self-signed app is blocked by Gatekeeper. So the
Homebrew cask downloads the release's source, runs `make test app` on the user's Mac with the
Command Line Tools, and puts Curtain.app in /Applications, where Spotlight finds it. There is no
download button until Curtain is notarized.

The app is signed with a certificate made on that Mac ("Curtain Local Signing", in its own
keychain, by `Tools/signing-identity.sh`), not ad hoc. Ad hoc signing ties the Accessibility
permission to each build's hash: after an upgrade System Settings still showed it on, but macOS no
longer trusted the app, and the brightness keys stopped working (#11, 2026-11-21). The keychain goes
on the user's search list, or `codesign` on macOS 26 can't find the certificate (#37, fixed in
0.4.2 on 2026-11-22). No Apple account is needed.
