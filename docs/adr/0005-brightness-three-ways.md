# Brightness three ways: Apple screen, DDC, software

Every screen gets real brightness where it can and a stand-in where it can't, decided once when
the screen is found (2026-11-21, #11, #12):

1. **Apple screen** (the MacBook, Apple's monitors): the backlight, through macOS.
2. **DDC monitor** (Apple silicon only): the monitor's own brightness, over its cable. Writes go
   off the main thread and only the newest waiting value is sent, because a slider drag is far
   faster than a monitor takes them. The first change is read back once: many monitors, hubs and
   adapters answer reads but ignore writes, and such a monitor moves to software for good.
3. **Dimmed in software**: the screen's colour curve scaled down. It lasts only while Curtain
   runs, so the row says so while it's below full.

Changes macOS reports back within a second of Curtain's own are echoes and are ignored, or
the slider would jump back while it's dragged. The DDC code and the brightness indicator are
ported from MonitorControl (MIT, see NOTICE). On Intel Macs every monitor is dimmed in software.
