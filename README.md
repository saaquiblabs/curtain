<p align="center"><img src="docs/img/curtain-256.png" width="112" height="112" alt=""></p>

<h1 align="center">Curtain</h1>

<p align="center"><b>Turn off every screen but yours.</b><br>Windows stay where they are. Real brightness for every monitor, from your Mac’s menu bar.</p>

<p align="center">
  <a href="https://github.com/saaquiblabs/curtain/releases"><img src="https://img.shields.io/github/v/tag/saaquiblabs/curtain?label=version&color=5d6fa6" alt="Latest version"></a>
  <img src="https://img.shields.io/badge/macOS-13%2B-2a2f3b" alt="macOS 13 or newer">
  <img src="https://img.shields.io/badge/price-free-2a2f3b" alt="Free">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT-2a2f3b" alt="MIT licence"></a>
</p>

<p align="center"><a href="https://curtain.saaquiblabs.com"><b>curtain.saaquiblabs.com</b></a></p>

<p align="center"><a href="https://curtain.saaquiblabs.com"><img src="docs/img/social-preview.png" width="840" alt="Curtain's menu by day, with both screens on, and at night, with the L27h-4A monitor turned off behind drapes, over a mountain at dusk."></a></p>

## Install

```bash
brew install saaquiblabs/tap/curtain
```

Then open **Curtain** from Spotlight and look for the curtain in your menu bar.

**Needs:** macOS 13 Ventura or newer.

<p align="center"><a href="https://curtain.saaquiblabs.com/#see"><img src="docs/img/readme-mac.webp" width="840" alt="In your menu bar: your screens, as they sit on your desk. A MacBook with Curtain's menu open: a map of the desk with the L27h-4A behind drapes, the MacBook's brightness, and Turn on."></a></p>

## What it does

- **Turn off** any screen in half a second. No flash, and its windows stay put. **⌃⌥C** darkens every screen but the one you’re on.
- **Disconnect** a monitor without touching the cable, or the MacBook's own screen: macOS treats it as unplugged, and **Reconnect** brings it back. If the last other screen goes, the MacBook comes back by itself.
- **Brightness** for every screen, set on the monitor itself over DDC (dimmed in software where a monitor won’t listen).
- **Brightness keys** work on the screen under the pointer, and **Follow the Mac** keeps monitors in step with the MacBook.
- **Never leaves you in the dark:** your last screen can’t be switched off, and quitting brings every screen back.

<p align="center"><a href="https://curtain.saaquiblabs.com/#keys"><img src="docs/img/readme-desk.webp" width="840" alt="Every screen but yours goes dark. One key. After ⌃⌥C on a desk of three screens: the two monitors behind drapes, the MacBook still lit with “You're here”. Their windows are still there."></a></p>

## See it work

The whole app in under two minutes: turn a screen off, dim it, disconnect it and bring it back. No sound.

https://github.com/user-attachments/assets/401f5fa5-d8e6-4ec5-8c07-c9ff12fce162

## Free, all of it

Every feature, for any use, work included. Curtain sends nothing anywhere: no account, no analytics.

<details>
<summary>What other display apps charge for</summary>

<br>

They do far more than Curtain and are worth paying for if you need that. Checked 25 November 2026.

| In Curtain | Elsewhere |
|---|---|
| Disconnect a monitor | BetterDisplay Pro, $21.99 ([free and Pro](https://betterdisplay.pro/guide/licensing/free-and-pro-features/)) |
| Turn off screens, ⌃⌥C | Lunar’s BlackOut, in Lunar Pro, $23 ([Lunar Pro](https://lunar.fyi/pro)) |
| Follow the Mac | Lunar’s Sync Mode, in Lunar Pro ([Lunar](https://lunar.fyi/)) |
| Brightness keys, unlimited | Free in Lunar for 100 a day ([Lunar Pro](https://lunar.fyi/pro)) |
| Use at work | BetterDisplay’s free features are for non-business use |

</details>

## Good to know

- **One permission**, only for the brightness keys: **Accessibility** (System Settings → Privacy & Security). The menu links to it while it’s missing.
- **Apple silicon** sets real monitor brightness. On Intel Macs, monitors are dimmed in software; turning screens off works on both.
- **Disconnect** uses an undocumented macOS function. If a future macOS removes it, Disconnect stops and everything else keeps working.

<details>
<summary>Build from source</summary>

<br>

With Apple’s command line tools (`xcode-select --install`):

```bash
git clone https://github.com/saaquiblabs/curtain.git && cd curtain
make run          # build and open
make test         # logic tests (touch no display)
make test-desk    # just one of them (any folder in Tests/)
make renders      # pictures of the real menu, in build/renders
make screenshots  # refresh these pictures and the social preview
```

The first build makes a self-signed “Curtain Local Signing” certificate in its own keychain, so
the Accessibility permission survives rebuilds. To send a change, read
[CONTRIBUTING.md](CONTRIBUTING.md).

</details>

<details>
<summary>Uninstall</summary>

<br>

```bash
brew uninstall curtain                                  # quits Curtain, then removes it
tccutil reset Accessibility com.saaquiblabs.curtain     # the Accessibility entry
defaults delete com.saaquiblabs.curtain                 # its settings
```

</details>

## Credits

The DDC code, the brightness indicator and the private function declarations are ported from
[MonitorControl](https://github.com/MonitorControl/MonitorControl) (MIT; see [NOTICE](NOTICE)). Thank you to its authors.

## Licence

MIT © Najmush Saaquib, see [LICENSE](LICENSE). The Curtain name and icon belong to Saaquib Labs
and aren’t covered by the licence: please don’t use them for a fork or another product.
