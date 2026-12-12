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

<p align="center"><a href="https://curtain.saaquiblabs.com"><img src="docs/img/curtain-loop.webp" width="840" alt="A Mac on Curtain's page: its drapes part on a mountain at dusk, Curtain's menu opens from the menu bar, Turn off on the MacBook closes the drapes over its screen, and a summary shows 1 screen off with Turn back on."></a></p>

## Install

```bash
brew install saaquiblabs/tap/curtain
```

Then open **Curtain** from Spotlight and look for the curtain in your menu bar.

**Needs:** macOS 13 Ventura or newer.

## What it does

- **Turn off** any screen in half a second. No flash, and its windows stay put. **⌃⌥C** darkens every screen but the one you’re on.
- **Disconnect** a monitor without touching the cable: macOS treats it as unplugged, and **Reconnect** brings it back.
- **Brightness** for every screen, set on the monitor itself over DDC (dimmed in software where a monitor won’t listen).
- **Brightness keys** work on the screen under the pointer, and **Follow the Mac** keeps monitors in step with the MacBook.
- **Never leaves you in the dark:** your last screen can’t be switched off, and quitting brings every screen back.

<table>
  <tr>
    <th>On</th><th>Dimmed in software</th><th>Off</th>
  </tr>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/on-dark.png"><img src="docs/screenshots/on-light.png" width="260" alt="Both screens on: a map of the desk, and a row for each screen with its brightness."></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/dimmed-dark.png"><img src="docs/screenshots/dimmed-light.png" width="260" alt="A monitor that ignores DDC, dimmed in software, with a line saying so in its row."></picture></td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/off-dark.png"><img src="docs/screenshots/off-light.png" width="260" alt="The L27h-4A turned off: drapes closed over it on the map and across its row, with Turn on."></picture></td>
  </tr>
</table>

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
make renders      # pictures of the real menu, in build/renders
make screenshots  # refresh these pictures and the social preview
```

The first build makes a self-signed “Curtain Local Signing” certificate in its own keychain, so
the Accessibility permission survives rebuilds.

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
