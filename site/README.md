# site/

Curtain's page, `curtain.saaquiblabs.com` (#42): Astro static, no UI framework, built by Openship
with `rootDirectory: site`. Set up like D-Tox's (`../d-tox/site`), from which `astro.config.mjs`,
`tests/verify.mjs`, `tests/serve.mjs`, `scripts/sync-brand.mjs`, the layout and the 404 page are
ported. Pages: `/`, `/changelog`, `/privacy`, 404.

```sh
cd site
npm ci
npx playwright install chromium   # once, for Lighthouse
npm run dev                  # http://localhost:4321
npm run typecheck            # astro check
npm test                     # unit tests (node --test): the changelog reader, page vs README
npm run verify               # the gate: tests, build, links, Lighthouse (~1 min); runs before each push
npm run verify:deploy        # what the Openship deploy runs: the same minus Lighthouse
npm run pictures             # refresh public/menu etc. from `make renders` (Mac only)
npm run sync-brand           # refresh the Saaquib Labs mark (needs your access to saaquiblabs)
```

- **Where things are:** `src/pages/` (one file per page), `src/layouts/Base.astro`,
  `src/components/` (the home page's big pieces: `Mac.astro` the first screen, `Laptop.astro`,
  `Desk.astro`; `home/` its other sections; `mac/` the Mac's menu bar, notch, Dock and HUD),
  `src/styles/` (`site.css` for every page; `home/` and `mac/` split by part, imported by
  `index.astro` and `Mac.astro` in the order they cascade), `src/home/` (the home page's script),
  and the rest of `src/` (the desktop, the menu, the notch player, the app's rules ported).
- **Lead:** Turn off, windows stay (owner's pick on #42, 2026-11-25). The page names no other app.
  Every claim on `/` is in the README: change both together. `tests/facts.test.mjs` checks the
  install line, the macOS it needs, and that the README links here.
- **Install:** Homebrew first, plus Build from source. No download button until Curtain is
  notarized (a downloaded, self-signed app is blocked by Gatekeeper; Homebrew builds it on the
  visitor's Mac instead).
- **What's new** is `../CHANGELOG.md` itself, read at build time (`src/changelog.mjs`): a version
  bump updates the page with the next deploy. It reads only the shapes the file uses (`##
  <version> — <date>`, paragraphs, `- ` lists, `**bold**`, `` `code` ``, `#n`); keep to them.
- **Look:** Linen & Dusk, the app's (`Sources/Theme/Theme.swift`). The page is always day (owner, #70); night darkens only the Mac on the first screen (`.mac-desk`), from the visitor's
  setting, until they choose with the menu bar's moon on `/` (#41, #69): the page's colours change
  in a ripple (`src/look.ts`), kept in `localStorage` until chosen again. `src/theme.mjs` applies it
  before the first paint (`<html data-theme>`, and the `media` of every `data-scheme` element); a
  new dark rule or picture must obey it too (`tests/theme.test.mjs` checks). The header's pull
  switch was removed in #70 (owner, round 9); its research stays in
  `../docs/research/pull-cord-switches.md`.
- **Pictures:** `public/menu/*.webp` (light and dark, the renders' own names), `og.png` and the icons come from the app's
  renders and `docs/img`. Openship has no Swift, so they're committed; after a UI change run
  `make renders` at the root, then `npm run pictures`, look at them, commit.
- **Try-it desk** (under ⌃⌥C, #63): with Curtain running, ⌃⌥C never reaches the page (Curtain
  takes it system-wide, undetectably), so `C` alone plays it while the desk is on screen, as do the
  button and the screens; the copy owns up to the real one. Curtain takes the C but
  not ⌃ and ⌥, so the page spots a ⌃⌥ press with no C (`chordWatcher`): it closes the desk's drapes
  too and jumps there, every time (VoiceOver's ⌃⌥ commands look the same, hence no live
  announcement). Landing there, the section is centred under the header at its own height, never
  stretched, with nothing else in view (owner, #63); in a shorter window it fits, the monitors
  shrinking. Screens under 600px tall keep its own height. Which keys count: `src/demo.mjs`,
  `tests/demo.test.mjs`. The button glows until the first try (not with reduced motion).
- **Brand:** `public/brand/symbol-flat.svg` is a copy from the `saaquiblabs` repo, pinned in
  `src/brand/PINNED`. Don't edit it; run `npm run sync-brand [-- <sha>]` (with
  `BRAND_REPO=git@git-personal:najmushsaaquib/saaquiblabs.git` on the owner's Mac).
- **Analytics:** self-hosted Umami, cookieless. The tag is left out until `analytics.websiteId` in
  `src/site.ts` is set (step 1 below); Privacy then says so by itself. Lighthouse blocks it.
- **Verify:** D-Tox's budgets: Lighthouse 100 in all four categories on phone and desktop for every
  sitemap page (one exception: the home page's phone performance may be 99, because its opening
  drapes hold Speed Index back; owner, #70), page JS < 50 KB, page < 400 KB, every link answers. Callers: the git pre-push hook
  (`.githooks/pre-push`, installed by `npm ci`; full gate on pushes that touch the site) and the
  Openship deploy (`verify:deploy`, no Lighthouse, about 2 minutes; as D-Tox's #55).
- **Versions:** exact pins only (`.npmrc`). Astro 7.4.7, Node ≥ 22.12, npm 11.19.1.

## Deploy

The page is built with Openship from `main`, by hand after a merge (no auto deploy). The build runs
`npm run verify:deploy`. The maintainers' server steps are kept outside this repo.
