
## Phase 2.8.3 hotfix

### Root causes

The loading label was only a visual state. Title click/touch, keyboard, and global title gesture paths could still run before the boot sequence had completed, so repeated or accidental touchscreen input could advance past the loading splash. The cinematic skip path also invoked the synchronous `GAME.save()` directly from scene teardown. Serializing the full save and writing it to `localStorage` on the skip/completion input stack delayed the first playable Open World frame.

### Focused implementation

`main.js` now initializes `GAME.bootReady` as false and sets it only after world construction, system initialization, the uncull/render warm-up, and `GAME.hud.titleReady()` have completed. Title presses, global title gestures, and `GAME.startGame()` reject requests before that state is true; the existing second-splash menu flow and normal mode buttons remain unchanged. Existing touch text updates already required the loading class to be absent, so no touch-control redesign was needed.

The Open World intro callback now marks `prefs.openWorldIntro` immediately, queues the existing synchronous save for the next task, and ignores a duplicate callback after the flag is set. `scenes.js` clears a scene completion callback before invoking it, making skip/completion delivery one-shot. Scene skip still only tears down the current scene; it does not rebuild the city, reload assets, or initialize a second Three.js world.

### Verification

All project JavaScript files passed `node --check`; `git diff --check` passed. Focused Phase 2.8.3 source assertions passed 11/11, covering boot readiness ordering, title/start guards, loading-state touch behavior, deferred one-time intro saving, one-shot scene completion, skip routing, and absence of city rebuild/asset reload in the skip path. No Playwright, Chromium, or other dependencies were installed. No emulator or physical-device test was performed; device-level behavior remains unverified, and Android verification is limited to the existing Actions APK workflow and artifact inspection.
