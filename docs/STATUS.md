# Status — 2026-12-17

Curtain 0.5.5 is on GitHub (saaquiblabs/curtain, public, tags v0.1.0 → v0.5.5, GitHub releases from
0.5.0) and in Homebrew (`brew install saaquiblabs/tap/curtain`, cask 0.5.5, released 2026-12-17), and running on the
owner's Mac (M2 MacBook Air, macOS 27.2, Lenovo L27h-4A over a USB-C/HDMI cable). Read
`CHANGELOG.md` for what each version did and `README.md` for the features.

## Handoff (2026-12-17): 0.5.5 released, the version for r/macapps

- **0.5.5** (PR #100; tag, GitHub release, cask 0.5.5 in saaquiblabs/homebrew-tap 34c08d4): the #68
  app work (new drapes, focus on the map, monitors on real stands, the map with just the MacBook).
  There is no 0.5.4: the owner named this one 0.5.5. `make test` not run (ask-first rule).
- **Site** (PR #99, deployed by the owner): the drapes' cloth is painted once and moved by CSS, the
  opening waits on plain glass for it, and the glass follows the wallpaper. Deploy `main` again
  after 0.5.5, or /changelog lags.
- **Order from here (owner):** the r/macapps post and the launch film (../curtain-70, branch
  `70-video-scenes`), then tidying the codebase (codebase-design skill), then the README and repo
  layout for open source.

## Earlier handoff (2026-12-16, night): 0.5.3 released

- **The launch video lives in `docs/launch-video.md`:** the owner's rules, the tools, the three
  reference videos studied, the storyboard, the plan and a "Where we are" log. Read it first when
  working on the video, on any computer.
- **0.5.3** (PR #92; tag, GitHub release, cask 0.5.3 in saaquiblabs/homebrew-tap 13a6d2f): the desk
  map shows each screen's real wallpaper when it has one fixed picture (`Sources/Wallpaper.swift`),
  and the map follows the brightness slider while dragging. Deploy `main` after it, or /changelog
  lags.
- **Downloads are counted:** every brew install fetches the release's `curtain-X.Y.Z.tar.gz`, and
  GitHub counts it: `gh api repos/saaquiblabs/curtain/releases --jq '.[] | {tag: .tag_name,
  n: [.assets[].download_count]}'`.
- **Lost menu bar icon (macOS 27):** after ⌘-dragging Curtain's icon out, MenuBarAgent logged
  `isAllowed: false` even with System Settings → Menu Bar showing it on. Restarting MenuBarAgent
  (not ControlCenter) brought it back.
- **The r/macapps clip:** recorded in Cap (open source, Studio mode) at the monitor's normal
  2560x1440 (the HiDPI 1280x720 mode made the menu fill the screen). The owner wants a story-style
  clip after three r/macapps posts (links on #70); Reddit needs a sign-in to download them.

## Handoff (2026-12-16): start here

The work moves to the owner's personal Claude from here. Everything it needs is in this file, on
issue #70 and in `.references/70-post/`; nothing lives only in the old chat.

- **0.5.2 is released** (2026-12-14: tag, GitHub release, cask). **The site wasn't deployed after
  it**, so the live /changelog stopped at 0.5.1. The owner is deploying `main` by hand (the deploy
  command is under "Curtain's page" below). After any version bump, deploy, or /changelog lags.
- **#70, what's left: the r/macapps launch.**
  - **No video (owner, 2026-12-14).** A film recorded from the page's mock Mac was rejected: it
    reads as a mock. It's on branch `70-video` (local only; don't merge or push it).
  - **A picture post instead.** The kit is in `.references/70-post/` (local, not in git):
    - `1-app.png`: a real screenshot of the monitor's menu bar with Curtain's menu open and the
      MacBook off, beside one line on the use case. A redo, waiting for the owner's OK.
    - `2-menu.png`: the three features beside the real menu renders. Approved.
    - `3-free.png`: "Every plan is free", lifetime licence $0. Approved.
    - `post.md`: the title and text, from the maker's letter on the page.
  - Before posting, check r/macapps' flair and self-promotion rules; Reddit blocks automated
    fetches. The owner posts.
  - Still open on #70: a pass on browsers, phone and reduced motion, and an install on a clean
    account.
- **Open decision: real wallpapers in the app's desk map** (Sources/DeskMap.swift draws
  `Theme.wallpaper`, a gradient). `NSWorkspace.desktopImageURL(for:)` gives the picture only for a
  single fixed wallpaper. A folder (the owner's setup returns `~/Pictures`), dynamic and aerial
  wallpapers fall back to the gradient. If the owner says yes, it ships as 0.5.3, and picture 1 is
  retaken with one fixed wallpaper.
- **Taking real screenshots on the owner's Mac:**
  - `screencapture -x -D 1` (monitor) or `-D 2` (MacBook).
  - Hide the terminal first: `osascript -e 'tell application "System Events" to set visible of
    process "ghostty" to false'`, then `open -a Ghostty` after.
  - The terminal has no Accessibility permission, so it can't press ⌃⌥C. The owner presses it, and
    menu clicks, on spoken cues (`say "Press control option C"`, then a delayed `screencapture -T 4`).
  - Turn off's cover window shows in a capture (the gamma fade before it doesn't).
- **Owner's rules for launch media:**
  - No music and no instruments, drums included; plain sound effects only.
  - Show the real app and the use case, simply.
  - Ask before recording any video.

## Handoff (2026-12-11, noon round 5, last for #69): start here

Branch `69-mac-playground`, committed, not pushed. Round 5 built; the owner said #69 closes after it:
- Phone: the hand-off text no longer runs off the right (`.bridge` is one full-width column).
- Glass only where drapes are: the menu panel lost its flutes for a fine grain (`--grain`, site.css);
  window, About, Control Center get the same grain. Light surfaces are more solid (window .95,
  panel .9, rows .94) so they read apart; night is neutral graphite, the desktop's wallpaper dimmed.
- ⌃⌥C / Turn off: a HUD in the middle of the desktop, the three screens with drapes closing over
  the ones turned off (Mac.astro `.hud`, index.astro `flash`).
- Hand-off: more room above the strip, each promise on a coloured app-style tile, a stronger glow,
  faint glass drapes tied back at both edges (desktop only).
- Zoom grows from the window's top-left, so the green light stays under the pointer; it moves only
  to fit on the desktop.
- Day/night: a View Transition, the new look opening in a circle from the click, out of a blur
  (theme.mjs `swap`, site.css), for the header lamp too.
- Section planes zoom in (.9 to 1) coming in and back (.94) going out; on their own layer.
Next: owner's OK, then push, PR, rebase-merge, close #69.

## Handoff (2026-12-11, late morning round 4)
- **#69 still in progress, branch `69-mac-playground`, committed locally (3858d59), not pushed.**
  Owner's round 4 (~11:15), all built, owner hasn't judged:
  - Window **on the left** (the menu drops down on the right); zoom grows from its corners (a
    transform-only animation), green light shows − when zoomed, zoomed window drags; the Dock icon
    **toggles** minimise/restore; the genie aims at the icon's resting middle.
  - **Notch at real size** (10.8% wide, 85% of the menu bar tall; `--wing` 14px, `--nh`).
  - **Apple menu:** About (draggable), App Store, Recent Items, Restart, Lock Screen. No password:
    click or any key opens the lock screen. Sleep / Shut Down / System Settings / Force Quit / Log
    Out removed.
  - **Wallpapers, second pick:** 5 photos (tatra, ranges, snowpeaks, alpenglow, annapurna) + 7
    oils (magpie first, sainteadresse, heron, genoa, sierra, hunters, impression). Prints and
    westfjords/cliff/sahara/valley dropped. Paintings at 1440 now q44 (magpie 127 → 69 KB).
  - **Menu panel is fluted glass** (owner: "the actual app itself where we have the icons" =
    the menu on the page, per their screenshot; the native app is untouched).
  - **Hand-off after the drapes:** the page's colour + weave rise over them (`.sh-floor`), then
    `.bridge` (index.astro): one line, one sentence, the promise strip centred over Glow (openship's
    aurora, ported earlier, was unused). Copy in `story.md`.
  - verify ok: Lighthouse 100; `/` desktop 336.2 KB, JS 48.6 KB; scroll 1–2 slow frames in ~200.
- **Next:** owner looks; then the performance squeeze; then push + PR.

## Handoff (2026-12-11, morning round 3)
- **#69 still in progress, branch `69-mac-playground`, committed locally (facebcb), not pushed.**
  Owner's second round of feedback (~10:00), all built, owner hasn't judged:
  - **Scroll drapes:** a rod with rings and end caps, a clear acrylic wand at each leading edge,
    edges that meet (no overlap), hidden off-screen at ±102% with `.shut[data-on]` so nothing sticks
    at the sides after scrolling back, faster (rail 0–14%, drapes 4–70% of the run).
  - **Glass everywhere Curtain draws:** a shared `--gd` (site.css: ribs, sheen, tint from
    `--drape-a/b`) on the desk screens, Curtain's menu rows + tiles (live blur, small),
    the opening drapes and the tie-backs (no blur); the Mac turned off uses the painted frost
    (`--frost` now on `.mac`, painted when `data-state` becomes `off`). The old `--pleat` stripes are gone.
  - **Wallpapers:** the owner's 17 (`wallpapers.mjs`: 9 Unsplash photos, 8 public-domain paintings
    from Commons), random 10–30 s, a different one of 5 transitions each time. NOTICE credits all;
    **the 5 new photos' Unsplash pages aren't recorded yet** (credit links to the licence page);
    fill in `page` when known.
  - **Apple menu works or is greyed out** (`src/system.ts`, loaded on first use): About This Mac
    (UA client hints, cores, display; "Nothing is sent anywhere"), Lock Screen (any password),
    Sleep, Shut Down (boots to lock), Restart (boots, resets the desktop). System Settings greyed.
  - **Light mode was hard to find:** the sun/moon now has a tooltip, and a **Control Center**
    (`src/cc.ts`, loaded on first click) has Dark Mode, Wi-Fi, the Quran player and the wallpaper.
  - **Second click closes:** Music (notch), Control Center, Curtain's menu from every opener (the
    menu used to close on focus-out before the click toggled it back open).
  - **The window:** 420 px, on the right, quieter (headline, one line, Try it here), zoom (green
    light, double-click the title bar, Window > Zoom), drag, minimise, close. `story.md` updated;
    the first beat's action is now Try it here.
  - `npm run verify` ok: Lighthouse 100 on every page; `/` JS 49.2 KB of 50 (system screens and
    Control Center split out to fit), page 344.5 KB of 400. Scroll: 1–2 slow frames in ~200.
- **Asked the owner:** does "on the app itself" mean the macOS app's drapes too? That's app work,
  not #69; their answer goes on #69 (no new issue).
- **Next:** owner looks; then the performance squeeze; then push + PR.

## Handoff (2026-12-11, morning round 2)
- **#69 still in progress, branch `69-mac-playground`, committed locally (bf3d74c), not pushed.**
  Owner looked at the midday round (09:05) and asked for these, now built (owner hasn't judged):
  - **Dock: six apps at most.** Finder, Safari (GitHub), Photos (next wallpaper), Music (Quran),
    App Store (install) | Curtain | Trash. Notes/Settings dropped (What's new is on the desktop,
    the menu in the menu bar); the unused icons are deleted from `public/dock` and `app-icons.swift`.
  - **Notch names the surah** when closed (`.n-now`), not an icon; `notch.ts` keeps `name` in
    localStorage so index.astro can show it before the player loads.
  - **Our own surah picker** (`notch.ts` + `styles/notch.css`): frosted list under the notch,
    search (number, name, meaning, Arabic), keyboard, combobox semantics. Native `<select>` gone.
  - **Battery:** drawn at the real level, bolt beside it while charging (it used to show full when
    charging). The owner saw 100% because **Helium** (like Brave) reports "1, charging, 0, Infinity"
    on every laptop against fingerprinting; that reading now shows a plain battery, no number. No
    page can get the true value in those browsers.
  - **Scroll drapes rebuilt** (owner: "crunky and chunky", abrupt hand-off, wants frosted +
    fluted/"fractal" glass): glass drapes; the frost is a blurred canvas snapshot of the desktop
    painted once as the run starts (a live `backdrop-filter` on moving panes cost 57 slow frames in
    ~200; now 1–4); scroll-driven CSS (`view-timeline:--run` on `.mac-run`) moves them on the
    compositor, JS fallback for Firefox; the foot of the Mac fades into `--bg` so the page carries
    on with no hard edge. Run is now 100svh.
  - `npm run verify` passes (Lighthouse 100; `/` desktop 332.5 KB of 400, JS 44.8 KB). The pull
    switch check flaked once (background mid-fade), passed on rerun.
- **Still waiting on the owner: wallpaper picks** (see below), then push + PR.

## Handoff (2026-12-11, midday): start here
- **#69 still in progress, branch `69-mac-playground`, committed locally (a0ffc33), not pushed.**
  Owner's decisions (on #69): **real app icons** (owner accepts the risk; NOTICE says so),
  **transition = the curtain draws across**, **Bluetooth dropped**. Built (owner hasn't judged):
  - Dock: real icons exported by `site/scripts/app-icons.swift` (`npm run icons` → `public/dock/*.avif`,
    ~47 KB). Magnification `src/dock.mjs` (tests/dock.test.mjs): cosine falloff from resting
    centres, eased in/out per frame, the spot under the pointer stays put, the swell is cut so
    nothing leaves the Dock or the screen. Narrow screens drop `data-opt` apps. Photos = next
    wallpaper, Music = notch player, System Settings = Curtain's menu, Notes/App Store/Safari link.
  - Trash: desktop files (`DESKTOP` in Mac.astro) drag into it or ⌘⌫/Delete; it fills; click opens
    a Trash window (Put Back, Empty); right-click: Open / Empty Trash; Finder › Empty Trash,
    File › Move to Trash. Click selects, double-click/Return opens.
  - Menus: Tahoe's Apple menu (icons, "1 update" pill, real shortcuts; Sleep/Shut Down/Lock turn
    the MacBook off via index.astro's `sleep`), frosted glass restyle, icons beside items.
  - Status: battery % (Battery Status API, Chrome/Edge), connection (Network Information, Chrome),
    else static icons.
  - Wallpaper every 30 s; new one fades in **over** the old (no dip). Notch: volume + mute, kept.
  - Scroll: `.mac-run` holds the Mac sticky for 70svh while `.shut` drapes close (`--shut`), the
    name shows, then the page carries on. Off under Reduce Motion.
- **Waiting on the owner: wallpaper picks** (10–15) from the contact sheet (45 candidates: the 4
  current, 20 Unsplash, 21 public-domain paintings via Wikimedia Commons). Not in git; the sheet is
  rebuilt from `scratchpad` data, so if lost, rebuild it. Then extend `src/wallpapers.mjs` (source,
  credit) and `scripts/wallpapers.mjs` (Commons/Unsplash download), update NOTICE + About This
  Wallpaper, check `npm run verify` budget, dev server for the owner, their OK, push + PR.
  Art Institute of Chicago's image server refuses scripted downloads (Cloudflare): use Commons.

## Handoff (2026-12-11, late morning): start here
- **#69 still in progress, branch `69-mac-playground`, committed locally (6cf2e45), not pushed.**
  Owner's round of the mid-morning handoff below is built; **owner hasn't judged it yet**:
  - The Mac is now `site/src/components/Mac.astro` (markup + styles), measured against
    `.references/69/` at 1×. Menu bar flush, 37 px, 13 px system font with
    `-webkit-font-smoothing:auto` (antialiased was why ours read thin), 23 px between titles; ink
    white on dark photos, black on light (`data-ink`), soft top shade per photo (`--shade`).
  - Notch: one black element (`.notch`): live activity by default (art + bars), hover/focus/tap
    grows it into the player; `src/notch.ts` fills `.n-panel`, `src/styles/notch.css` lays it out.
  - Dock: 77 px glass at tile 57, 4 px gaps, dots, hairline + glass Trash, frosted tooltip pill.
    Genie on minimise and back: geometry `src/genie.mjs` (tests/genie.test.mjs), driven in
    `src/desktop.ts` with 48 cloned slices, each clipped to its exact trapezoid. Close still fades.
  - Wallpapers: four Unsplash photos (`src/wallpapers.mjs`, `scripts/wallpapers.mjs` fetches and
    encodes AVIF 800/1440/2560; credits in NOTICE and View › About This Wallpaper).
  - Traffic lights stay 24 px apart (target-size; macOS uses 20).
  - `npm run verify`: Lighthouse 100 everywhere; desktop `/` 297.2 KB of 400, phone 313.0, JS 33 KB.
  - Not done: third-party app icons from the owner's Dock (Zed, WhatsApp, …) are others'
    trademarks, so the Dock keeps our own items + a Trash; Dock size/frost as settings not built.
- **Owner looked (2026-12-11, ~08:20): "so far this looks good"; next round, all on #69, in a fresh chat:**
  New references in `.references/69/` (local only, never commit or upload; open each with Read):
  `apple-menu-owner-frosted.png` (the real Apple menu: rich frosted glass, SF icons beside items,
  "4 updates" pill, real shortcuts), `dock-boringnotch-site.png`, `boringnotch-site-desktop.png`
  (theboring.name: its Dock and icons read as a real Mac; no licence, so learn from it, copy no
  code), `boringnotch-site-dock-hover-trash-bug.png` (their bug: magnifying pushes the Trash out
  of the Dock; ours must never do that).
  1. **Dock and icons:** our icons are what make it ugly. Icons and Dock must look like a real
     Mac's (as theboring.name's do); magnification must be as smooth as a real Mac's (ours isn't),
     and the Dock must grow without anything leaving it. **Decide with the owner first:** real
     Apple/third-party app icons are those companies' artwork; options are our own icons drawn to
     Apple's icon grid, or the owner accepting that risk.
  2. **Trash you can use:** a few desktop/Dock items the visitor can drag into the Trash, as on a
     Mac (Trash fills; Empty Trash; put back).
  3. **Menus richer:** the real Apple menu's frosted glass, font, SF icons beside items and hover
     look (`apple-menu-owner-frosted.png`); ours is thinner than that.
  4. **Status items from the visitor's own laptop:** battery % (Battery Status API: Chrome/Edge
     only, Safari/Firefox don't offer it, so fall back to a plain icon), network (Network
     Information API: Chrome only, and it says connection type, not Wi-Fi bars). Bluetooth can't be
     read by a page without a permission prompt: show it static or drop it. Tell the owner these
     limits.
  5. **Wallpaper every 30 s** (was 10), crossfade smooth. **Owner wants 10–15 wallpapers and to
     choose them:** offer a contact sheet (Unsplash, and public-domain art as theboring.name does,
     e.g. Art Institute of Chicago / Rijksmuseum CC0 paintings) and let them pick. Budget: only the
     first loads with the page.
  6. **Volume** for the notch player (a volume control; remembered).
  7. **Mac → rest of the page transition:** currently bad; find a creative way (e.g. zoom out of
     the screen into the MacBook, or the curtain drawing across as you scroll). Propose 2–3 to the
     owner before building.
  Then dev server for the owner, their OK, push + PR (branch still unpushed).

## Handoff (2026-12-11, mid-morning)
- **#69 still in progress, branch `69-mac-playground`, committed locally, not pushed.** This round
  (commit after ead960c) did:
  - **Curtain's menu rebuilt point for point** from UI.swift / DeskMap.swift / Theme.swift
    (`site/src/playmenu.ts`, `styles/playmenu.css`): app sizes in px, DeskLayout.tiles and
    TilePreview.look ported to `playground.mjs` (tested), the real stands, deck, pleats, woven
    slider with the sun knob, keycaps, stitched threads. Compared at 2x against `make renders`
    (on/off/disconnected, light/dark): matches to a couple of px. Owner hasn't judged it yet.
  - Wallpaper cycles every 10 s with a crossfade (registered colours); a pick ends the cycle; off
    under Reduce Motion. **Owner: the wallpapers themselves must go** (see below).
  - Notch player (`src/notch.ts`, `styles/notch.css`, `recitation.mjs`, `surahs.mjs`, tested):
    QuranicAudio (owner's pick), reciters Maher Al-Muaiqly + Mishary Alafasy, audio only on play,
    Media Session, privacy page updated. **Owner: the notch looks "slapped on"; redo it.**
  - Menu bar glass and a baseline Dock (57 pt, magnify to 76): **owner rejected both.**
  - `npm run verify` passed before the Dock baseline: Lighthouse 100 everywhere, desktop `/`
    213.7 KB of 400, JS 29 KB.
- **Owner's references are local, not in git** (they show private browser tabs; never commit or
  upload them): `.references/69/` at the repo root (ignored through `.git/info/exclude`). Open them
  with Read before starting:
  - `dock-owner-dark.png`, `dock-owner-over-wallpaper.png`, `dock-owner-magnified-tooltip.png`:
    the owner's real Dock (Tahoe, tilesize 57, largesize 76, autohide on). Light frosted glass, the
    wallpaper's colour through it, a thin light rim, corner radius about a quarter of its height,
    icons spaced by their own margins, a small black running dot under each, one hairline separator
    before the Trash. Magnified: icons rise above the glass, which keeps its height; the name shows
    in a frosted grey pill with a small tail above the icon.
  - `menubar-owner-flush.png`, `desktop-owner-flush-menubar.png`, `menubar-real-vs-ours.png`: the
    real menu bar is **flush, with no visible background**: white SF Pro text (bold app name) with
    a faint shadow straight on the wallpaper, at most a soft darkening at the top. Ours (bottom of
    `menubar-real-vs-ours.png`) has a beige band, wrong font size and weight, and a notch that's too
    big and pasted on.
  - `notch-apple-macbook-pro.png`: the real notch: black, exactly the menu bar's height, small
    rounded bottom corners, about 10% of the width, a faint camera dot; the menu bar runs flush
    either side.
  - `notch-notchnook-expanded.png`, `notch-notchnook-in-situ.png`, `notchnook-site-reference.png`
    (NotchNook by lo.cafe, a paid app: learn from it, copy nothing): the expanded notch is one black
    shape flowing out of the notch, rounded bottom corners, album art, title/artist, small
    transport controls, tabs on top; premium and seamless.
- **Owner's next round (2026-12-11), all on #69:**
  1. **Menu bar:** flush like the real one (no band); the glass comes from things on top of it
     (menus, notch). Real macOS font sizes and weights, icons and spacing; compare against the
     references until indistinguishable.
  2. **Notch:** real proportions (Apple's reference), not pasted on. By default it shows that
     something is playing (a live activity: small art left, moving bars right, NotchNook-style);
     on hover it expands into the player (play/pause, reciter, surah) as one seamless black shape.
  3. **Dock:** match the owner's Dock in the references exactly (glass, frost, size, padding,
     corners, separator, dots, magnification, tooltip). Add the **genie effect** when the Curtain
     window is minimised (and back from the Dock). Keep Finder-like system items plus our own
     (GitHub, Install, Privacy, What's new). Owner mentioned Dock size / frost / glass as settings.
  4. **Wallpapers: real, good photographs** instead of the abstract gradients, with more contrast;
     licence must allow it (e.g. Unsplash licence, credit in NOTICE) and they must stay inside the
     page budget (AVIF/WebP, sized per viewport, later ones loaded lazily). Keep the 10 s crossfade.
  5. Icons, fonts, widths and depth must match macOS; learn from the best notch/desktop sites, write
     our own code (theboring.name has no licence: don't copy it).
  Then: start the dev server, open it for the owner, and only after their OK push + PR.

## Handoff (2026-12-11, morning): start here
- **#69 in progress, branch `69-mac-playground`, committed locally (1956abf), not pushed.** The first
  screen is now a full-window Mac (owner: "exactly like" vorssaint.com, our wallpapers and colours,
  Apple's icons): four drifting wallpapers, a menu bar whose menus all work, a draggable Curtain
  window carrying the headline, a notification, desktop icons, a magnifying Dock. Header hides
  until you scroll past; the menu bar's moon is the lamp on `/` (verify.mjs checks the cord on
  /privacy). SF Symbols exported by `site/scripts/sf-symbols.swift` (`npm run sf`), used as CSS
  masks. Story pictures load as the story nears: desktop `/` 208.8 KB of 400, Lighthouse 100.
- **Owner's next round (2026-12-11), all on #69 (see its latest comment):** wallpaper changes by
  itself every ~10 s (as boring.notch's site does); the menu bar is real macOS frosted glass; the
  notch plays Quran recitation (owner supplies the source); the Dock matches macOS exactly; and
  Curtain's menu must look like the real app (it doesn't yet). Then push + PR.
- **Next:** continue #69 with the prompt in that comment.

## Handoff (2026-12-11, late night)
- **#66 done (owner signed off on the dev server):** every beat is one section (`.screen`) with one
  headline and the one action its beat names (`data-action`; `site/tests/story.test.mjs` checks
  both against `story.md`). Owner's balance: sections keep their own height on one rhythm; only the
  first screen fills the window (window-high sections left short ones adrift on big screens).
  Depth is ported from openship (Apache-2.0) as CSS scroll-driven animations, no script: planes
  rise and brighten, headlines and cards follow, the hero's menu and banner drift in layers; all
  off with Reduce Motion. No scale on scroll: it flickered in Chromium (owner). Found: Lightning
  CSS folds `animation-timeline` into an `animation` shorthand, which Chrome drops; write
  longhands (tested). Desktop `/` 386.1 KB of 400. The owner deploys this one.
- **Next:** `/implement #69` (Mac playground), then #70; #67, #68 and #46 are medium.

## Handoff (2026-12-11, night)
- **#65 done (PR #75, owner signed off on the dev server):** desktop header is saaquiblabs's open
  layout (owner's pick of four: glass bar, open + pill, floating capsule, clear → glass): loose icon
  and buttons, links in a glass pill, a progressive blur under it, light over the dark desk
  (`[data-section=dark]`). Phones keep the thick glass bar (`--glass` tokens, contrast in
  `tests/header.test.mjs`). The first screen has the dusk glow (`Glow.astro`,
  `scripts/bake-glow.mjs`) and the promise strip with solid Phosphor marks under "Made with care":
  the only flair there, kept subtle (owner). Found: the minifier dropped the unprefixed
  `backdrop-filter`, so Chrome never blurred the header; always write `-webkit-` first (tested).
  Desktop `/` 384.9 KB of 400. The owner deploys this one.
- **Working rule (owner):** I start the dev server myself (stopping stale ones first), open it for
  the owner, and stop it only after they say it looks good. Astro detaches it: `npx astro dev stop`.
- **Next:** `/implement #66` (one idea per screen, built on the beats), then #69, #70; #67, #68 and
  #46 are medium.

## Handoff (2026-12-11, later)
- **#64 done (PR #74, owner signed off):** the home page tells the story in `site/src/story.md`,
  eight beats agreed with the owner (problem → ⌃⌥C → menu → Turn off or Disconnect → it always
  comes back → privacy → free, made with care → install), with the owner's "Why I built this"
  note (their story, signed Saaquib Labs). Every `<section>` carries `data-beat`;
  `site/tests/story.test.mjs` keeps page and story in step: change the story first. Desktop `/`
  395.9 KB of 400. The owner deploys this one.
- **Next:** `/implement #65` (thick frosted-glass header, ported from saaquiblabs), then #66
  (one idea per screen, built on the beats), #69, #70; #67, #68 and #46 are medium.

## Handoff (2026-12-11): #63
- **#63 done (PR #72, owner signed off):** the try-it desk under ⌃⌥C. With Curtain running the
  page still follows ⌃⌥C (it sees ⌃⌥ without the C; `site/src/demo.mjs`), every time, landing
  the card centred under the header at its own height with nothing else in view; `C` plays it on
  the page; the button glows until the first try. Desktop `/` is 396.1 KB of the 400 KB budget:
  watch it in the launch-page tickets.

## Handoff (2026-11-26, night): start here
- **Live today:** Curtain's page has a day/night pull switch under the header's right end (#41,
  PR #59, deployed and checked from outside). Our own code (`site/src/lamp/cord.mjs`, 5 KB, after
  lamp-mode and Kokonut UI, MIT): a ceiling pull switch that clicks at the bottom of the pull; the
  page's colours ripple from its lamp with a warm ring riding the change (~0.75 s). The choice is
  kept until pulled again (`site/src/theme.mjs`). Research: `docs/research/pull-cord-switches.md`.
  Owner's rounds of review are on #41.
- **Next:** `/implement #46` (Disconnect for the MacBook's own screen).

## Handoff (2026-11-25, evening): start here
- **Shipped today:** 0.5.0 (Disconnect, hover results, Turn back on banner) and 0.5.1 (Disconnect
  and Reconnect keep the menu under Curtain's icon: owner's desk test, PR #47; tag, cask, release
  done). Curtain's page merged to `main` (#49) and deploys in ~2 min without Lighthouse (#50).
- **Open issues:** #41 (umbrella, Step 6, Curtain on the web), #46 (Disconnect for the MacBook's own screen; parked under #41, cap lifted once).
- **Live (2026-11-25, later):** curtain.saaquiblabs.com answers over HTTPS. Claude made the
  Openship project (`proj__6YbpR8AwDxISx8g`, D-Tox's settings) and the domain over SSH with the
  owner's permission; the first deploy ran before the domain existed, so a second deploy made the
  route. Checked from outside: `/` 200, `/privacy` 200, `/privacy/` 308 → `/privacy`, `/nope`
  404, `/changelog` shows 0.5.1. Umami (step 1) still optional. #42 was auto-closed by #49's merge
  and reopened: the value copy is still to do.
- **#42 done (2026-11-25, PR #54, deployed):** the page now has Why Curtain and Turn off or
  Disconnect (Lenovo's PSREF figures only: L27h-4A 21.7 W typical, under 0.5 W asleep; Turn off
  given no number). Replace with our own once `Tools/measure-power.sh` has a clean 3-minute-step
  run (~25 min, quiet Mac; `docs/power/pilot-*.csv` was too noisy). `site/tests/facts.test.mjs`
  fails if a page names another app.
- **Next chat:** `/implement #46` (Disconnect for the MacBook's own screen).

## The product, as agreed with the owner
- Five features only: brightness per screen, turn a screen off, brightness keys for monitors,
  Follow the Mac, one shortcut (⌃⌥C, Control+Option+C; was ⌃⌥⌘C until 0.3.0). Nothing else unless the owner asks.
- The owner is visual: every control must show what a click will do before it's clicked
  (labelled buttons, hover hints, the screen's state written in its row). Premium, its own
  identity: Linen & Dusk (owner's pick on #3), built into the menu in #4. Every colour, font
  role, radius, surface and timing lives in `Sources/Theme.swift`; `make theme-check` fails if a
  view picks its own. Custom fonts (Newsreader Italic wordmark, Manrope everything else) are bundled in
  `Resources/Fonts` and registered at launch by `Sources/Fonts.swift` (#5; system font fallback,
  logged once; `make test` and `make renders` fail if a role misses its real face). Released as 0.3.0 (#6);
  polish after that is small 0.3.x tickets.
- Small steps, one release each, each with a CHANGELOG entry.

## Decisions made (candidates for ADRs)
- **Port, don't fork.** MonitorControl needs Xcode (storyboards, SPM); this Mac has only the
  command line tools. Ported DDC (`Sources/DDC.swift`), the brightness indicator
  (`Sources/OSD.swift`) and private declarations (`Sources/Private.swift`), MIT, in `NOTICE`.
  Built with `swiftc` + Makefile like Lost Buttons. No SwiftUI `@State` (the CLT lack its macro
  plugin): use ButtonStyles / ObservableObjects instead.
- **Turn off is the default** way to switch a screen off: gamma fades to 0 in ~0.25 s, a black
  window at shielding level blocks clicks, backlight to 0 (Apple screens / DDC). No display
  rearrangement, so no blink. The pointer can still wander onto it (invisible).
- **Disconnect** (`CGSConfigureDisplayEnabled`; called Unplug and hidden behind a right-click on
  Turn off until #25) blanks every screen 2–5 s while macOS rearranges, so it was wrapped in a 2 s
  CGDisplayFade (0.3 s out, 1.2 s hold, 0.5 s in). Since #25 (0.5.0) it's its own button on
  every row (the MacBook's too since #46, 0.5.2), Reconnect on a disconnected row; `Sources/RowButtons.swift`
  (tested) says which row gets which. In code the state is still `curtained` / `setCurtain`. **Fade test (#22, macOS 27.2, 2026-11-22):** the owner
  watched Unplug + Reconnect of the Lenovo three ways (today's 2 s fade, no fade, a short fade)
  and picked the **short fade: 0.15 s out, no hold, 0.15 s in**. `withFade` uses it since #25.
- **Disconnecting the built-in screen** (#46, 0.5.2, owner's desk checks 2026-12-12/13, MacBook
  Air M2 + L27h-4A): the keyboard, trackpad and Touch ID keep working (the old "macOS disables
  them" note was wrong). With no real screen left (the monitor's cable out), WindowServer adds a
  virtual stand-in, vendor 'unkn' model 'virt', and makes it main: `Desk.isPlaceholder` keeps it
  out, so `mustTurnAllOn` reconnects the MacBook (< 0.5 s). After wake the MacBook is disconnected
  again only once another screen is shown. macOS keeps display settings per set of screens
  (`/Library/Preferences/com.apple.windowserver.displays.plist`): the monitor alone can have HDR
  off and look dull; the first MacBook Disconnect shows a note (`Wording.hdrNote`). Both screens
  blank 5–6 s while macOS rearranges. `Screens.log` (subsystem com.saaquiblabs.curtain) logs each
  refresh and settle.
- **Session-only display changes** (`.forSession`). `.permanently` rewrote macOS's saved display
  arrangement. macOS still touches its display plist on any change, but modes and profiles stay.
- **Every launch starts with all screens on.** Any exit (Quit, logout, SIGTERM/INT/HUP) restores
  screens, backlights and colours.
- **Software dimming scales the screen's own calibrated gamma table** (captured before Curtain
  touches it). Writing a plain formula curve turned the Lenovo blue.
- **Apple display = built-in or vendor 1552.** macOS 27's DisplayServices "accepts" brightness
  for any monitor but the hardware never changes.
- **DDC is verified once**: the first real change is read back; if ignored, that monitor is
  dimmed in software from then on (`ddcIgnored.<uuid>` default).
- **The menu never sits on a screen that's off** (#8, owner's pick): Turn off's cover is above
  the menu, so `place()` moves it, still open, to a screen that's on (pointer's, then the main
  menu bar's, then any; `Sources/MenuRefuge.swift`, tested in `make test`).
- **The menu is Curtain's own panel** (borderless NSPanel, glass, under the click), not
  NSPopover, which placed itself off-screen when a menu bar manager moved the icon.
- **Signed with a local self-signed certificate** (#11), not ad hoc: ad hoc's designated
  requirement is the cdhash, so every rebuild silently voided the Accessibility grant (switch
  still on, `AXIsProcessTrusted()` false, F1/F2 went to macOS). `Tools/signing-identity.sh` makes
  "Curtain Local Signing" once in `~/Library/Keychains/curtain-signing.keychain-db` (own file,
  fixed non-secret password, so `make` never prompts); requirement = identifier + certificate
  leaf. `Tools/check-signing.sh` rebuilds and fails if the requirement changes. Anyone running as
  the user can sign with it, as with any local signing setup.
- **Homebrew is a cask that builds from source** (#14): `Casks/curtain.rb` in
  saaquiblabs/homebrew-tap downloads the tagged tarball, runs `make test app` in
  `preflight_steps` and moves `Curtain.app` to /Applications. Not a formula: Spotlight doesn't
  index Homebrew's Cellar, and a formula's post-install sandbox can't write /Applications. The
  cask also quits Curtain on uninstall (`uninstall quit:`, screens restored) and on upgrade, and
  reopens it after. Not a prebuilt release zip: it would be quarantined and Gatekeeper rejects a
  self-signed, unnotarized app. The steps run in Homebrew's sandbox with `HOME` swapped for a temp
  dir, so the cask passes the real `HOME` and makes `~/Library/Keychains` writable: the user's
  "Curtain Local Signing" certificate (same file as dev builds) is made on first install and
  reused by every upgrade. **Signing outcome, verified 2026-11-22 on the owner's Mac:** a
  first-time install made the certificate inside the sandbox with no prompt; install and upgrade
  (0.2.2 → 0.2.3, local tarballs) gave the same designated requirement as `make app`; after the
  upgrade Curtain was reopened and still trusted (its event tap was live); uninstall quit it and
  left nothing running or in /Applications; Spotlight finds /Applications/Curtain.app. **Since 0.4.2
  (#37):** on macOS 26 `codesign --keychain` finds no identity unless that keychain is also on
  the user's search list (`~/Library/Preferences/com.apple.security.plist`); the script adds it,
  and the cask runs `Tools/signing-identity.sh` as its own first step with that folder writable
  (inside `make`'s sandbox the write silently does nothing). Verified on a MacBook Pro, macOS 26.6:
  brew install from a local 0.4.2 tarball with the keychain off the list. Bumping a
  version: new tag, then a GitHub release for the tag (`gh release create vX.Y.Z --latest`, notes =
  brew lines + that CHANGELOG section; from 0.5.0, earlier tags have none), then in the tap
  `Tools/release-source.sh curtain X.Y.Z`: it uploads the tag's source tarball to the release and
  sets the cask's `version` and `sha256` (since 2026-12-03 the cask downloads from the release so
  GitHub counts installs; don't edit them by hand, or the url points at a file that isn't there). **From 0.4.1 `make app` builds
  `build/app.noindex/Curtain.app`** (Spotlight skips `.noindex` folders, so only
  /Applications/Curtain.app shows): the cask's `app` line points there from 0.4.1.
- **Apple screens' rows follow macOS's brightness reports** (#11):
  `DisplayServicesRegisterForBrightnessChangeNotifications` calls back on every change, from any
  process (verified with a second process). Curtain's own writes come back too, late; values it
  wrote in the last second are ignored (`Sources/BrightnessEcho.swift`, tested in `make test`).
  Follow the Mac rides on the same reports (and on Curtain's own MacBook changes, which are
  echoes); its 1 s timer is only a fallback. Written new: MonitorControl only reads brightness
  on demand. A DDC monitor changed with its own buttons is still read only at launch.
- **Logic tests are plain executables**: `make test` builds small executables from `Tests/<name>/main.swift` with only
  the sources they check (no XCTest with the command line tools) and runs them. First one:
  `MenuToggle`, what a click on the menu bar icon does (#7).
- **A software-dimmed screen's row says it goes back to full on quit** (#12, owner's pick of
  three): software dimming is a colour curve that ends with Curtain, so below 100% the row reads
  "Dimmed by Curtain until it quits" (line kept, invisible, at 100% so the row doesn't jump) (`Sources/QuitNote.swift`, tested in
  `make test`). No note at 100% or for Apple/DDC screens.

- **The pointing hand comes from one modifier** (#10): `.clickable()` in `Sources/UI.swift` puts
  an AppKit view behind the control with a cursor rectangle and an always-active tracking area
  (the menu is a non-activating panel, so Curtain usually isn't the active app). SwiftUI's
  `pointerStyle` needs macOS 15; push/pop leaves the hand stuck when a control vanishes under the
  pointer. Which cursor is `Sources/Pointer.swift` (tested in `make test`): hand only when
  clickable and enabled.

- **The desk map** (#24, 0.4.0, owner's pick on #23): bezelled monitors with drapes from both
  sides, above the rows, shown with two screens or more. Tiles come from `Screen.bounds`
  (`CGDisplayBounds`), laid out by `Sources/DeskLayout.swift` (whole desk fitted into 340 × 90 pt,
  6 pt gaps; tested). An unplugged screen keeps its last bounds, moved along with a screen that
  stayed when macOS shifts the origin (not yet watched on a real unplug). The rows' curtain is the
  same two-sided drapes; drapes take 720 ms, the one motion over 250 ms. Tile ↔ row lighting goes
  through `LitScreen`.
- **Hover results** (#26, 0.5.0; owner put the line under the map): `LitScreen.result`
  holds the control under the pointer (row pills, slider via `onContinuousHover`, Quit);
  `Sources/TilePreview.swift` says what its tile shows (halfway: drapes 0.5, presence 0.5, or the
  glow at the pointer's brightness; Quit reaches every tile), `HoverLine` says it under the map
  (above the row with one screen). Tooltips are gone; the lines are VoiceOver hints. A click
  clears the preview so the real change takes over with its own motion. `Drapes` animate one value
  (`Gather`, an Animatable modifier): solid until fully open, so a preview leaving takes 0.2 s and a
  real Turn on 720 ms (the old fixed 0.71 s hide made previews linger, then cut; owner's desk test).
- **Menu under the icon on Disconnect and Reconnect** (0.5.1, 2026-11-25, owner's desk test): the
  menu keeps its distance from the right edge (`MenuRefuge.fromRight`/`underIcon`), where menu bar
  icons sit on every screen, not a fraction across; it is placed again on
  `didChangeScreenParameters` (and 0.4 s later), because a returning monitor first comes back at a
  temporary place. Released: tag v0.5.1, cask 0.5.1, GitHub release.
- **MacBook Disconnect** (#46, 0.5.2): offered with its safety net; see the Disconnect notes above. Released: tag v0.5.2, cask 0.5.2, GitHub release (2026-12-14).
- **Turn back on banner** (#27, 0.5.0): `Screens.turnOff(_:)` is the one way the row's
  Turn off and ⌃⌥C turn screens off; it calls `didTurnOff`, and `TurnBackOnBanner`
  (`Sources/Banner.swift`) shows a non-activating panel at the bottom centre of the screen under
  the pointer. Where, what it names and when it goes is `Sources/TurnBackOn.swift` (tested): 6 s,
  held while the pointer is on it and 2 s after it leaves, gone at once when its screens are back
  on. Never key, so the menu stays open; its view takes the first click (`acceptsFirstMouse`).
  Esc (global + local keyDown monitors, only while it shows; global needs Accessibility) or its ×
  closes it; it can be dragged and stays where dropped (`shownOn` follows it). Owner, 2026-11-25:
  no duration setting, 6 s stays.

## Learned the hard way (keep)
- The owner's Lenovo answers DDC reads but ignores every write (brightness, contrast); likely
  the HDMI↔USB-C cable. Owner hasn't checked the monitor's DDC/CI menu yet. A USB-C↔USB-C
  (DisplayPort) cable would probably make hardware brightness work.
- macOS sends a reconfiguration callback when a display goes off but not when it comes back,
  so Curtain also re-checks on wake, screens wake, session active, unlock and screen-parameter
  changes.
- Colour profiles were set to the panels' own factory profiles on 2026-11-21 (Lenovo
  "L27h-4A", MacBook "Color LCD"); they had been Display P3 / Adobe RGB overrides.
- The owner's menu bar is full: a menu bar manager hides Curtain's icon. `open
  build/app.noindex/Curtain.app --args --show` opens the menu at launch.
- Pictures of the menu: `make renders` draws the real menu from made-up screens (light and dark ×
  on, dimmed in software, dimmed in software at 100%, off, disconnected, Accessibility notice, and
  `hover`/`hover-off` with every control drawn as if under the pointer, `preview-*` with one
  control's result on the map, #26, and `banner*` for the Turn back on banner, #27) into `build/renders/`, touching no
  display (`Tools/render-menu`). The menu takes its `Screens`/`Keys` from outside; `.preview`
  initialisers build fake ones. Offscreen capture draws stray ticks on stroked capsules, so
  capsule outlines are filled rings (`CapsuleOutline`). macOS won't give an offscreen window the
  Increase Contrast appearances, so `Theme.previewIncreaseContrast` makes every colour take its
  contrast variant for the `contrast-*` renders (the real thing is still worth a look on a real
  Mac: macOS also cuts transparency then). It also writes `*-voiceover.txt`: every element
  VoiceOver reaches, read from the real accessibility tree. SwiftUI builds that tree only after
  an assistive app asks, so the tool sets `AXManualAccessibility` and `AXEnhancedUserInterface`
  on itself first (both needed); the run fails if a control loses its name or a slider its
  percent. VoiceOver wording lives in `Sources/Wording.swift` (tested in `make test`). It can't show the
  cursor either, and this terminal can't move the pointer (no Accessibility): the owner checks the
  hand cursor on their desk.
- Testing behaviour: drive `Screens.shared` from a scratch `main.swift` compiled with every source except
  `main.swift`. Test Turn off on the MacBook screen (no blink on the Lenovo the owner reads on).
  Only test Disconnect with the owner's OK: both screens go black.
- From Lost Buttons: an ad-hoc-signed app registered with SMAppService was killed at launch
  after every `brew upgrade` (cdhash pinned). Curtain is signed with a stable certificate and the
  cask keeps it at one path (/Applications/Curtain.app), so "Open at login" should survive
  upgrades; it can only be switched on from Curtain's own menu, so the owner checks it (#14).

## Not done / untested
- Brightness keys: on the owner's desk (#11) they never reached Curtain because of ad-hoc
  signing (fixed). Whether this Mac's F1/F2 arrive as system-defined events once trusted is
  still to be confirmed by the owner. Follow the Mac, Open at login: built, never exercised.
- Intel Macs: software dimming only (MonitorControl's IntelDDC not ported).
- Memory ~90 MB (SwiftUI); idle CPU not measured.
- On saaquiblabs.com/work, the org profile, the repo's website field and the Homebrew cask, all linking curtain.saaquiblabs.com (2026-11-26). Homebrew: `brew install saaquiblabs/tap/curtain` (#14).
- **Curtain's page, curtain.saaquiblabs.com (#42): live since 2026-11-25** (Openship project
  `proj__6YbpR8AwDxISx8g` and its domain made by Claude over SSH with the owner's permission;
  Umami still optional). Astro, set up like D-Tox's, pages from the owner's look on
  2026-11-25 (the app's fonts, Linen & Dusk, drapes on load, six real renders, the ⌃⌥C desk,
  `/changelog` folded as openship.io's); leads with Turn off, windows stay (owner, 2026-11-25), names no other app;
  Homebrew first, no download until notarized. Gate (`cd site && npm run verify`): Lighthouse 100
  on every page, phone and desktop; it runs in the git pre-push hook (`.githooks/pre-push`) on pushes
  touching `site/`, `CHANGELOG.md` or `README.md`. The Openship deploy runs `npm run verify:deploy`
  (tests, build, links; no Lighthouse, Install `npm ci --omit=dev`): about 2 minutes, as D-Tox's #55. Going live: the [HUMAN] steps in `site/README.md`
  (all done but Umami, which is optional). **Deploy** after each merge to `main`, by hand: `ssh najmush-oracle
  '~/.openship/bin/openship --local deploy --project proj__6YbpR8AwDxISx8g --branch main --env production
  --watch'` (domain `dom_3ahHEPds2A_XA9Dj`, certificate to 2027-02-23). After a UI change: `make renders`, then
  `cd site && npm run pictures`, commit. `/changelog` is CHANGELOG.md, so a version bump needs a
  deploy to show.

## Next (the plan agreed with the owner, one step per release)
1. ~~No more jarring blackout~~ done in 0.2.0 / 0.2.1.
2. ~~**Own identity**~~ done in 0.3.0; owner signed off on #1 (2026-11-22). Was: a page with 3 visual directions (ideas: Velvet & Brass, Linen & Dusk,
   Midnight Theatre; curtain types people buy most: sheer = dimmed, blackout = off), the real
   menu shown in each; the owner picks.
3. ~~**A menu you understand by looking**~~ done in 0.5.0 (2026-11-25, umbrella #20 closed): a map of the screens laid out like the real desk,
   each tile glowing with its brightness and a curtain sliding over it when off; verbs on every
   button; hover shows the result; "Turn back on" banner after turning off. Planned with the
   owner on 2026-11-22 as umbrella #20: panel-height fix (#21, 0.3.1), Unplug fade test (#22, done:
   owner picked a short 0.15 s + 0.15 s fade over today's 2 s one), comparison page (#23, done: owner picked bezelled monitors with drapes from both sides, the same drapes on the rows, drapes 720 ms as the one exception to the 250 ms rule; page linked on #23), desk map (#24, 0.4.0, built), Disconnect as its own
   button (#25, 0.5.0), hover results (#26, 0.5.0), Turn back on banner (#27, 0.5.0). Decisions are on #20.
   #25–#27 ship together as 0.5.0 (owner, 2026-11-22, noted on #20).
4. App icon + menu bar icon in the chosen identity (app icon done in #13).
5. Test and slim down: keys, Follow the Mac, Open at login; memory and idle CPU.
6. Release: GitHub release, Homebrew (`saaquiblabs/tap`), listing on saaquiblabs.com. Umbrella
   #41: Curtain's own page (#42, built in `site/`, going live), then the wider listing.
