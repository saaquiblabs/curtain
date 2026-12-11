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
  Curtain's icon, which opens the real menu, rebuilt in HTML; a small Curtain window to the right,
  quiet (owner: love the product first, then look for how to get it), which you can drag, zoom,
  minimise, close and bring back from the Dock; desktop icons and a Dock that magnifies. Turning
  the MacBook off closes the glass curtain over the whole desktop, with the Turn back on banner.
  Scrolling on, the glass drapes close from a rail and the Mac settles into the page.
- **Notification:** **Curtain is running.** This Mac is a live demo. Click the curtain in the menu
  bar, or press ⌃⌥C. (Button: Open menu.)
- **Action:** Try it here (opens Curtain's menu).
- **Hand-off (owner, 2026-12-11):** after the drapes meet, the page's colour covers them and a
  quiet screen follows, centred over the aurora: *The other screens rest. Your work stays where it
  is.* Then: Curtain is a small Mac app that turns off every screen you aren't using, and brings
  them all back with one key. The strip sits under it, in the middle.
- **Strip (#65):** under the label "Made with care" (owner, 2026-12-11), at the foot
  of the first screen, a slow line of promises with solid marks, all words agreed
  in the beats below: Free, all of it · No pro tier, no trial · Open source, MIT · Sends nothing ·
  No account · Everything comes back · macOS 13+. With the glow, the only flair on this screen.

## 2. key: one key

- **Kicker:** ⌃⌥C
- **Headline:** Every screen but yours goes dark. *One key.*
- **Line:** Press ⌃⌥C anywhere on your Mac and every screen except the one you're working on
  goes dark in half a second. Press it again and they all come back, with every window where
  you left it.
- **Visual:** the try-it desk (#63): the same three screens as the first screen's Mac (#69).
- **Action:** Try it (C, or the button).

## 3. menu: see your desk

- **Kicker:** In your menu bar
- **Headline:** Your screens, *as they sit on your desk.*
- **Line:** Click the curtain in your menu bar and you see every screen, placed as it really is
  and as bright as it really is. Point at a button and the picture shows what it will do before
  you click. Every picture here is the real menu, drawn by Curtain itself. (The slider step adds
  brightness for every monitor, and F1 and F2.)
- **Visual:** the real menu (the six renders).
- **Action:** none.

## 4. ways: turn off or disconnect

- **Kicker:** Two ways to switch off
- **Headline:** Turn off or Disconnect? *It depends how long.*
- **Line:** Turn off is for a break, a call, a dark room: the screen goes black and its windows
  stay. Disconnect is for the rest of the day: macOS treats the monitor as unplugged and lets
  it sleep.
- **Visual:** the two side by side (today's table), with Lenovo's figures.
- **Action:** none.

## 5. safe: it always comes back

- **Kicker:** Safe by design
- **Headline:** You can't lose a screen. *Everything comes back.*
- **Line:** Curtain never switches off your last screen, and every screen it switches off comes
  back: with a click, with ⌃⌥C, or by quitting.
- **Visual:** four cards: never your last screen; Turn back on, right where you are (the
  banner); remembers through sleep; Quit puts everything back.
- **Action:** none.

## 6. private: private and open

- **Kicker:** Privacy
- **Headline:** Sends *nothing.*
- **Line:** Curtain has no network code at all. No account, no analytics, nothing to sign up
  for, and nothing it could send. Every line is on GitHub under the MIT licence, for anyone to read.
- **Visual:** the four promises (today's list).
- **Action:** Read the privacy page.

## 7. care: free, made with care

- **Kicker:** Free, all of it
- **Headline:** Free for everyone. *Made with care.*
- **Line:** No pro tier, no trial, no limit. Use it at home or at work, on as many Macs as you
  like.
- **Beside the note:** Made for everyone (VoiceOver, Reduce Motion, Increase Contrast); Light by
  day, dusk at night.
- **Maker's note** (owner's words, see below).
- **Visual:** the note, signed.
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

## 8. install: in your menu bar in a minute

- **Kicker:** Install
- **Headline:** In your menu bar *in a minute.*
- **Line:** One line in Terminal. Needs macOS 13 Ventura or newer.
- **Visual:** the brew command, copyable; build from source beside it.
- **Action:** Copy.

---

## What left the page (#64)

- The numbers strip (0.5 s, 0 windows, 1 shortcut, 0 bytes): each number moves into its beat.
- "Why Curtain" (three reasons): the problem beat says it first; the reasons fold into beats 1–3.
- "The small things" grid: the banner, sleep and last screen go to beat 5; brightness keys to
  beat 3; accessibility and light/dusk to beat 7.
