

## Phase 2.5 — control positioning correction

This focused follow-up preserved the Phase 2.4 control architecture and changed only the authored on-foot positions. RUN moved from the isolated middle-right utility row into the lower-right action rail beside JUMP and FIRE. WPN moved immediately inboard as the secondary control in the same rail. FIRE, JUMP, RUN, and WPN now form one coherent right-thumb action area; AIM and contextual ENTER remain directly above it. The left movement/steering zone, safe-area anchoring, vehicle GAS/BRAKE rail, vehicle secondary controls, icons, labels, flags, callbacks, multi-touch paths, keyboard controls, pause behavior, and game systems were not replaced.

The coordinate check passed at 844×390, 1024×390, and 1280×390 landscape widths with no intra-group overlaps or clipping in the authored control rectangles. JavaScript syntax and `git diff --check` also passed. The existing Playwright smoke/regression suites and requested fresh mode screenshots were not run because Playwright/browser automation is unavailable in this sandbox; physical-device and emulator validation remain unavailable.
