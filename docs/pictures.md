# Pictures of Curtain: where they live, and how to redo them

Every picture of Curtain comes from one of three sources: the app itself (drawn offscreen by
`make renders`), the website (shot by a script), or the app icon. Nothing is drawn by hand. When the
app's look changes, redo them in the order below, so each step picks up the one before it.

## 1. The app's menu (from the app's own code)

`make renders` draws the real menu offscreen (Tools/render-menu) into `build/renders/` (not in git):
every state, light and dark, including many-screen desks (`four-screens`, `five-screens`).

| Picture | Where it shows | Made by |
|---|---|---|
| `docs/screenshots/{on,dimmed,off}-{light,dark}.png` | reference shots of the real menu (the site's live menu is checked against them) | `make screenshots` |
| `site/public/menu/{off,preview-turn-off,disconnected}-{light,dark}[-640].webp` | the website: the giant MacBook's menu, the install steps | `cd site && npm run pictures` |
| `docs/img/social-preview.png` = `site/public/og.png` | GitHub's social preview, the README's top picture, the site's link preview (og:image) | `npm run pictures` (runs `scripts/og.mjs`) |

## 2. The website (shot from the site)

| Picture | Where it shows | Made by |
|---|---|---|
| `docs/img/readme-mac.webp` | the README: "In your menu bar" | `cd site && node scripts/readme-shots.mjs` |
| `docs/img/readme-desk.webp` | the README: "Every screen but yours goes dark" | same |

`readme-shots.mjs` shoots the live site by default; before a deploy, point it at the dev server:
`SHOTS_URL=http://localhost:4321/ node scripts/readme-shots.mjs`.

## 3. The app icon

`docs/img/curtain-256.png` is the source. `npm run pictures` makes the site's `icon-32.png`,
`icon-64.webp`, `icon-168.webp` and `apple-touch-icon.png` from it. The app's own icon is
`Resources/AppIcon.icns` (`make icon`).

## Outside this repo

| Place | What | When and how |
|---|---|---|
| GitHub → saaquiblabs/curtain → Settings → Social preview | `docs/img/social-preview.png` | uploaded by hand after it changes (GitHub has no API for it) |
| saaquiblabs.com Work page (`../saaquiblabs/site/src/assets/work/`) | `curtain-menu-map.webp`, a copy of `site/public/menu/off-dark.webp` | copy it over |
| saaquiblabs.com home and Work page | `curtain-desktop.jpg`, `curtain-wide.jpg`, `curtain-phone.jpg`, `curtain-amb*` | in `../saaquiblabs/site`, `node scripts/capture-curtain.mjs` then `node scripts/bake-amb.mjs` (it shoots the live site; before a deploy, `CURTAIN_URL=http://localhost:4321/` shoots the dev server) |
| saaquiblabs GitHub profile (`saaquiblabs/.github`, local `../saaquiblabs-dotgithub`) | `profile/img/curtain-preview.png`, the social preview as a rounded card (the big picture at the foot); `profile/img/curtain.png`, the icon | `cd site && node scripts/profile-card.mjs`, then commit and merge there; the icon only if it changes |
| saaquiblabs `scripts/brand/curtain-scene/` | a designed scene picture | only if its design changes |

## The whole run, after the app's look changes

```sh
make renders && make screenshots          # the menu, every state; docs/screenshots
cd site && npm run pictures               # the site's menu pictures, og.png, social preview, icons
SHOTS_URL=http://localhost:4321/ node scripts/readme-shots.mjs   # README pictures (dev server running)
node scripts/profile-card.mjs             # the GitHub profile's Curtain card (in ../saaquiblabs-dotgithub)
# commit, deploy the site, then: upload the social preview on GitHub, and refresh saaquiblabs.com's
```

GitHub and browsers cache pictures: after a push, a hard refresh (⌘⇧R) shows the new ones.
