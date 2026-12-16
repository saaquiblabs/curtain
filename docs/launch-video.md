# The r/macapps launch video (#70)

The brief and the running log for Curtain's launch video. Written so any computer, and any Claude
session, can continue from here: read this file, then `docs/STATUS.md`, then issue #70.

## Where we are (update this at the end of every session)

- **2026-12-16:** three r/macapps videos studied (below). Storyboard agreed in outline; nothing
  built or rendered yet. Next: build scenes 1–3 only and render a 480p draft for the owner.

## The owner's rules for this video

- **No music, no instruments (drums included).** Sound is plain effects only: soft clicks, gentle
  whooshes, a quiet fabric "drape". Silent is fine too. (Salafi methodology; owner, 2026-12-14.)
- **No voice** for now: Reddit plays muted, so the words on screen carry it (owner may revisit).
- **Real app, not a mock.** The menu shown is the real one (`make renders` or a real screenshot).
  Drawn devices are fine as illustrations, like the references; a fake Mac page pretending to be
  the real thing was rejected (2026-12-14).
- **Big titles in the scene**, not subtitles.
- **Ask before rendering or playing any video**, every time: say what, why, which tools, how long,
  how much CPU (owner's global rule). Ask before running test suites too.
- **Leave the owner's main monitor free.** Everything here runs off-screen (headless Chrome,
  `make renders`); never take over the screen, never switch display modes, without asking.
- Work goes on a branch, merged by PR. The video file itself never goes into git.

## Tools and assets

- **Frame-exact recorder:** `site/scripts/film/record.mjs` + `sounds.mjs`, on the branch
  `70-video` (local to the owner's MacBook, not on GitHub). It slows the page's clock so no frame
  drops, then encodes with ffmpeg: `--draft` makes 854×480 at 30 fps (about 2–3 min), without it
  1920×1080 at 60 fps (about 6–8 min, CPU busy). On this Mac: start a new branch from `main` and
  bring the two files over with `git checkout 70-video -- site/scripts/film/record.mjs
  site/scripts/film/sounds.mjs`. `film.html` on that branch is the rejected film: don't reuse it.
- **Devices:** the page's MacBook and Lenovo drawings (`site/src/devices.ts`), traced to Apple's
  proportions (reference photos in `.references/70-desk/`, local).
- **The real menu:** `make renders` draws it into `build/renders/` from made-up screens, touching
  no display.
- **Fonts, colours, wallpapers:** the site's (`site/src/`).
- **Reference videos:** saved by the owner in `.references/70-post/refs/` (first/second/third.mp4,
  local, not in git: they're other people's work). Posts:
  - first: https://www.reddit.com/r/macapps/comments/1ymakum/a_macos_app_to_quickly_rearrange_external/
  - second: https://www.reddit.com/r/macapps/comments/1ylo8f0/leafy_look_up_words_in_context_anywhere_on_your/
  - third: https://www.reddit.com/r/macapps/comments/1yjdb8o/notchkin_20_glassy_and_sassy_in_all_the_right/
  Reddit only serves them to a signed-in account: on another computer the owner saves them from the
  browser. The notes below are enough to work without them.

## Storyboard (about 35 s)

1. **Cold open, Apple style (black, 0–5 s).** Words fade up one at a time: "You're working on one
   screen." … "The other one" (a monitor's glow rises behind the words) "is still on."
2. **Close-up of the real menu bar (5–12 s), second video's look.** Tilted, shallow focus, slow
   drift to Curtain's icon; a big cursor clicks it; the real menu opens with both screens'
   wallpapers on the map; the cursor clicks **Turn off**.
3. **Pull back to the desk (12–15 s), first video's look.** Light floor, drawn MacBook and monitor;
   the monitor's drapes close. Headline: "Turn any screen off."
4. **Word cards, third video's rhythm (15–24 s),** a click on each: "turn it off" / "turn it on"
   (drapes open, windows where they were) / "⌃ ⌥ C" (keycaps pop in) / "disconnect it" (the screen
   becomes a dashed outline) / "dim it" (the slider moves, the screen dims live).
5. **Promise (24–29 s).** Chips: Real brightness · Every screen · Sends nothing.
6. **Logo from light (29–31 s).** A soft spark on black grows into Curtain's icon.
7. **End card (31–35 s).** "Curtain. Free. Open source. Sends nothing.", a pill with
   `brew install saaquiblabs/tap/curtain`, curtain.saaquiblabs.com.

Every claim must be true of the shipped app (check README and CHANGELOG before writing a line).

## Plan

1. Build scenes 1–3 in one HTML file, render the 480p draft (after the owner's yes), show the
   owner. Stop there until the look is approved.
2. Scenes 4–7, one 480p draft, one batch of the owner's notes, fix.
3. Sounds (effects only), then the 1080p60 render (after the owner's yes).
4. Record each step in "Where we are" above, and a line on #70.

## What the three reference videos do

No hard cuts in any of them: every change is an animated transition. Studied at 2 fps, 10 fps on
key transitions, spectrograms for the sound (2026-12-16).

### first.mp4: QuickDisplaySettings (32 s, silent), "the clean explainer"

| time | scene | motion |
|---|---|---|
| 0–3 s | "EVERY MORNING / Monday. Tuesday. … Friday." + "Plug in. Drag. Repeat." beside a macOS Displays window where the 1/2 boxes get dragged around | day word swaps every ~0.5 s, the pain told as a montage |
| 3–4.5 | "Stop rearranging your displays every morning." centred | fade up |
| 4.5–6 | logo + name, "Display profiles for your Mac." | name fades in, slides left a little |
| 6–10.5 | "Save every desk as a profile." four cards appear one by one | cards fade + rise, staggered ~0.15 s |
| 10.5–16 | "Switch with one click." drawn laptop + monitor | blur-to-sharp entrance; the monitor fades away; laptop pushes in (camera zoom) until its screen fills the frame; real menu opens at the menu bar; click; devices fly to a stacked layout with big "1 / 2" badges |
| 16–19.5 | "Or press a shortcut." | keycaps ⌃ ⌥ ⌘ 3 pop in on a glass strip, devices re-arrange, badges |
| 19.5–24.5 | "Or automatically, the moment you plug in." | monitor appears as an empty dashed outline ("No external display"), fills in, macOS notification toast slides in |
| 24.5–27 | "Every setting, per display." | chips appear, then fill blue one by one |
| 27–32 | end card: logo, "Arrange it once. It stays arranged.", black pill button, URL, price/macOS line | held 4 s |

Grammar: one headline per scene, always top-centre; transitions are blur + fade (out-going scene blurs and fades while the next fades up). Light grey floor, one gradient wallpaper on every device. 3–5 s per idea. Silent.

### second.mp4: Leafy (45 s, music), "the Apple keynote look"

- The whole film is a **tilted macro close-up of a real screen**: 3D perspective, very shallow depth of field (only one line sharp), the screen's RGB sub-pixels and moiré visible. Most likely filmed with a camera on a real display, or done in After Effects with a 3D camera and lens blur.
- 0–3 s: cursor drags over "current", it highlights green, the menu bar pops a "Look up" button, cursor clicks it (all big, cursor huge).
- 3–5: the app's panel ("current /ˈkʌrənt/ (adjective, noun)", "Saved") and a lime "DEFINITION" sweeps through, motion-blurred.
- 5–9: Apple-style interlude on black: a light comet traces a line, the word "current" is drawn by light, a ring, sparkle dust.
- 9–15: back to the macro page, slow camera drift along the sentence, then a paint-wipe.
- 15–19: macro of the menu-bar clock ("Tue Oct 27 4:41 PM") ticking to 4:42; an extreme macro of RGB pixels as a transition.
- 19–38: the feature tour, each feature one camera move: select, Look up, Speak, definitions, "MEANING IN CONTEXT", a list of saved words, translations, example sentence. Dust-dissolve transitions.
- 38–45: hyperspace streaks → a glowing spark grows, dust reforms into the leaf logo, held on black.
- **Sound:** music with a steady beat plus whoosh/click effects throughout (spectrogram: pitched lines all the way, regular percussion). We can't use the music; the effects are the part to borrow.

### third.mp4: Notchkin 2.0 (45 s, music), "the playful story"

- White page, the black MacBook **notch** fixed at top-centre the whole film; a small yellow mascot peeks out of it.
- 0–8 s kinetic type, one or two words at a time, centred: "pssst / yes / you / not down there!!! / up here / a sassy notepad / in your notch / that keeps what matters / always within reach / interested?" Each word arrives with a quick motion blur; a black flash for the joke line.
- 8–22: the notch **grows into the real app** (dark notes list), then single notes fill the screen: hotel details, reading list (formatting applied live), code snippet (syntax colour), checklist ticks with a pink burst.
- Word cards between: "stack it / fold it / tick it / celebrate"; then "biiiiig attitude problem" in huge blurred type.
- 22–38: gags on the real UI: a broom sweeps a deleted note into letters, the mascot torches text with a flamethrower, a count-up of jokes ("2 notes. Now they can gossip." … "17 notes. Getting attached, are we?").
- 38–45: "what happens in your notch / stays in your notch" + padlock, then name, then notchkin.app.
- **Sound:** music (pitched content throughout), plus effects.

### How they were likely made

- first: vector scenes + one real UI capture, animated in a motion tool (After Effects, Motion, or code such as Remotion/HTML). Easy to reproduce in HTML.
- second: macro camera on a real screen, or After Effects 3D camera + lens blur + particles. The look is reproducible with CSS 3D perspective, a blur mask and real screenshots; the light/particle bits with canvas.
- third: kinetic type + real screen recordings, After Effects or similar. Reproducible in HTML.

### What Curtain takes from each

- From first: the structure (pain → name → one feature per scene → end card), headline top-centre, drawn desk with real menu inside, keycaps, dashed outline for "unplugged", chips, end card.
- From second: the cold open on black, the tilted macro close-up of the real menu bar and Curtain's menu (shallow focus, slow drift), light/particle transitions, the logo formed from light at the end.
- From third: word-by-word kinetic type for the hook, short punchy word cards between features, one fixed anchor on screen (for us: the menu bar icon), a little humour.
- Not taken: any music. Sound = clicks, soft whooshes, a light "drape" sound, optionally a voice.
