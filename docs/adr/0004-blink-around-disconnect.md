# A 0.15 s blink around Disconnect and Reconnect

macOS blanks every screen for a moment while it rearranges them, which reads as a glitch. Curtain
fades every screen out for 0.15 s first and back in for 0.15 s after, with no hold, so it reads as
a blink. Chosen on the real desk on 2026-11-22 (#22, released in 0.5.0), against the old fade (0.3 s
out, 1.2 s black, 0.5 s in) and against no fade at all. The same blink is used when everything
comes back at once; when you're left in the dark ([0003](0003-never-dark.md)) screens come back with no
fade.
