# Undocumented display functions, looked up at run time

Disconnect, an Apple screen's backlight and macOS's brightness indicator need functions Apple
doesn't publish (CoreGraphics' display configuration, DisplayServices, OSD.framework). Curtain
looks each one up by name when it starts (`Sources/Hardware/Private.swift`), instead of linking
against them, so a future macOS that removes one turns that feature off and leaves the rest
working, instead of stopping the app from opening. The declarations are MonitorControl's (MIT,
see NOTICE), except those marked "Curtain:".

The README says this plainly: if macOS removes the function, Disconnect stops and everything
else keeps working.
