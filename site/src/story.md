# Curtain's page, as a story (#64)

The home page tells one short story, one idea per beat. Each beat becomes one screen of the
page in #66 (one headline, one visual, at most one action). Every `<section>` in
`site/src/pages/index.astro` carries `data-beat="…"` naming its beat here, and
`site/tests/story.test.mjs` fails if a section has no beat or a beat has no section.

Copy rules: plain words, the owner's voice, no hype. Name no other apps. British spelling.

**Agreed with the owner on 2026-12-11** (beats and copy; the maker's note is their story, in
their words, tidied, signed Saaquib Labs). Change the copy here first, then the page.

---

## 1. problem: the screen you aren't using

- **Headline:** You're working on one screen. *The other one is still glowing.*
- **Line:** Curtain turns off every screen but yours, and keeps every window just where it was.
- **Visual:** the page is your MacBook (#69, owner's pick, 2026-12-11: "exactly like" a live-demo
  desktop, with Apple's own icons). The whole window is the Mac, and the site's header waits until
  you scroll past it. Wallpapers the owner picked (photographs and public-domain paintings), each
  coming in its own way every 10–30 s; a menu bar whose menus and Control Center work, with
  Curtain's icon, which opens the real menu, rebuilt in HTML; desktop icons and a Dock that
  magnifies. At night it is macOS graphite (owner, #70). Turning
  the MacBook off closes the glass curtain over the whole desktop, with the Turn back on banner.
  Scrolling on, the glass drapes (hung by eyelets, no rod) close and fade into the light of the page.
- **No window, no notification (#70, owner 2026-12-11):** the screen is the wallpaper, the menu
  bar, the Dock and Curtain's menu. The headline is there for search engines and screen readers;
  the curtain in the menu bar beckons with a soft ring until it's opened.
- **Action:** Curtain's icon in the menu bar (opens Curtain's menu).
- **Hand-off (owner, 2026-12-11):** after the drapes meet, the page's colour covers them and a
  quiet screen follows, centred over the aurora: *The other screens rest. Your work stays where it
  is.* Then: Curtain is a small Mac app that turns off every screen you aren't using, and brings
  them all back with one key. The strip sits under it, in the middle.
- **Strip (#65):** under the label "Made with care" (owner, 2026-12-11), at the foot
  of the first screen, a slow line of promises with solid marks: Free, all of it · No pro tier, no trial · Open source, MIT · Sends nothing ·
  No account · Everything comes back · macOS 13+. With the glow, the only flair on this screen.

## 2. menu: one giant MacBook (#70, owner 2026-12-11)

- **Kicker:** In your menu bar
- **Headline:** Your screens, *as they sit on your desk.*
- **Visual:** one giant MacBook Air, seen straight on, with no card or box: floating over the page
  with a soft shadow below it, as Apple's product shots (round 7). On its screen only the wallpaper (Blue Ranges), the menu bar, the Dock
  and Curtain's menu, open (the real menu's pictures). As you scroll, the menu shows each move in
  turn, with a word or two and one line, and every step of the scroll moves something: the MacBook
  rises in, the view leans in on the menu for its three moves, then leans back out:
  - **Turn off:** Black in half a second. Every window stays where it was.
  - **Point first:** The map shows what a button will do before you click.
  - **Disconnect:** As if unplugged: the monitor sleeps, from 21.7 W to under 0.5 W. (Lenovo's
    sheet for the L27h-4A.)
  - Then the lid closes, fluid as a video, and the shut MacBook settles mid-window, so no empty
    stretch is left above it: **No need to close the lid.** That would take the
    trackpad, the mic and Touch ID with it.
- **Action:** none.

## 3. key: one key

- **Kicker:** ⌃⌥C
- **Headline:** Every screen but yours goes dark. *One key.*
- **Line:** Press it anywhere on your Mac. Press it again and they're back, every window where it
  was.
- **Visual:** the desk (back from ccfcf24 in round 7): a Studio monitor, a portrait L27h-4A behind
  its right edge and a MacBook Air in front, grouped as Apple groups its devices on a soft grey
  stage, one wallpaper across them; beside it a close-up of the MacBook's keyboard whose ⌃, ⌥ and C
  are lit as a backlit keyboard lights them. Click a screen to work there (You're here moves).
- **Action:** Try it (C, or tap ⌃⌥C on the keyboard close-up).

## 4. care: free, made with care

- **Kicker:** Why I built this
- **Headline:** Free for everyone. *Made with care.*
- **Visual:** the maker's note (below), signed, on its own.
- **Action:** none.

### Why I built this (maker's note)

> My monitor is my main screen; the MacBook's is too small to work on. But I keep the MacBook
> open beside it, because closing the lid takes its trackpad, its mic and Touch ID with it. And
> its brightness never goes low enough to disappear. So it sat there all day, lit up in my face,
> using power for nothing. The apps I tried did a lot of things, but not this one simple thing:
> switch a screen off properly, and leave everything else alone. So I made Curtain.
>
> It's free because I doubt I'm the only one with this problem, and not everyone can pay for a
> pro version. I've learned so much from the open-source community and from Reddit; this is my
> thank-you. If it solves the problem for five more people, it has done what I made it for.
>
> — Saaquib Labs

From the owner's own account (2026-12-11, on #64). They tried other display apps first (not
named on the page): too much, too heavy, and none switched a screen off properly.

## 5. install: in your menu bar in a minute

- **Kicker:** Install
- **Headline:** In your menu bar *in a minute.*
- **Visual:** the brew command, copyable, then one line: Paste it in Terminal, then open Curtain
  from Spotlight. Needs macOS 13 Ventura or newer. No Homebrew yet? brew.sh
- **Under it:** Free, no account, sends nothing (to /privacy). The latest version. Build from
  source, folded away.
- **Action:** Copy.

---

## What left the page (#64)

- The numbers strip (0.5 s, 0 windows, 1 shortcut, 0 bytes): each number moves into its beat.
- "Why Curtain" (three reasons): the problem beat says it first; the reasons fold into beats 1–3.
- "The small things" grid: the banner, sleep and last screen go to beat 5; brightness keys to
  beat 3; accessibility and light/dusk to beat 7.

## What left the page (#70, owner 2026-12-11)

The Mac on the first screen is now the demo, so the page below it is short: much less text,
pictures used quietly, and it ends soon.

- The six-step menu story became three pictures with one line each; then (round 6) those three
  moves on one giant MacBook, one at a time, replacing the three tilted cards and the
  three-device desk.
- The welcome window and the "Curtain is running" notification on the first screen.
- "Turn off or Disconnect" (the table): its gist is the first and third pictures' lines; Lenovo's
  figures moved to the third.
- "Safe by design" (four cards) and "Privacy" (four promises): already in the strip (Everything
  comes back, Sends nothing, No account), and on /privacy.
- The two cards beside the maker's note (accessibility, light and dusk).
- Install's three steps: one line under the command. Accessibility for F1/F2 is asked for in the
  menu itself; the Intel note stays in the README.
