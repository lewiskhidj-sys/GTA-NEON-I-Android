# Phase 2.8 implementation

Phase 2.8 keeps the Phase 2.7 Three.js r128/Capacitor architecture and adds additive preference migration, persistent Open World entry, continuous Story mode, shared marker eligibility, safe runtime cleanup, once-only Story reward claims, and a reusable Costa Rosa 3D opening scene.

The existing airplane prologue remains the Story-mode introduction. Open World has its own first-entry cinematic, saved in `prefs.openWorldIntro`, with immediate scene skip and safe cancellation on exit. Browser automation was not installed or retried; validation is limited to source checks and Android packaging.

## Phase 2.8.1 hotfix

### Root causes

The Open World startup path correctly launched the Costa Rosa cinematic, but `missions.js` independently advanced its three-second `storyIntro()` timer in every mode. That function could call the first-day guide, Lola, and Story-facing guidance after the cinematic. The guide itself also had no Open World guard, and Lola’s automatic first tips plus the heist nudge could still speak in free roam. Mode exit cleanup reset ordinary mission state but did not centrally clear all guide, stranger, heist, route, and temporary HUD runtime state.

### Focused implementation

The hotfix keeps the existing Three.js r128, save format, progression ledger, missions, vehicles, cinematic, Capacitor packaging, and offline architecture. `missions.js` now blocks the automatic Story introduction in Open World and resets its transient intro timer during mode cleanup. `guide.js` rejects Open World offers/starts/updates and exposes a runtime-only cleanup hook. `lola.js` suppresses unsolicited first tips in Open World while leaving manual Lola interaction available. `heist.js` blocks its automatic nudge in Open World and exposes non-destructive cleanup; `strangers.js` exposes equivalent runtime cleanup. `main.js` invokes these hooks, clears navigation, and retains saved Story progress. No completion, cash, checkpoint, or reward data is erased.

Player-facing Story-mode naming now uses `STORY` in the main menu, mode status, manual headings/instructions, and the progress row; internal JavaScript identifiers such as `menu-missions` and `GAME.selectMode('missions')` remain unchanged for compatibility.

### Verification

All project JavaScript files passed `node --check`. `git diff --check` passed. Focused source assertions passed (13/13), covering Open World blocking of Story intro, guide, Lola tips, and heist nudges; centralized guide/stranger/heist/navigation cleanup; and Story label consistency. No Playwright/browser dependencies were installed or investigated. No emulator or physical-device test was performed in this environment; Android verification is limited to the existing Actions APK workflow and artifact inspection after the hotfix build.

## Phase 2.8.2 hotfix

### Root cause

`player.js` stored one global `health` and `armor` pair in `neonMayhemSave`. Mode selection changed gameplay mode but did not snapshot or restore condition, so damage, healing, armor pickups, purchases, rest, and respawn all affected the shared values.

### Focused implementation

`player.js` now stores `prefs.modeConditions.openWorld` and `prefs.modeConditions.story` inside the existing save structure. Old saves migrate their existing root `health` and `armor` values into both mode slots, preserving progress and avoiding a reset. The selected mode restores its condition before gameplay starts; the normal `GAME.save()` path snapshots only the active mode while retaining root health/armor for compatibility. Damage, respawn, health/armor pickups, bar healing, hardware armor/medkit purchases, and safehouse rest save the active mode through the existing save system. Cash, weapons, loadout, world state, Story progression, checkpoints, rewards, and intro flags remain shared and unchanged.

### Verification

All project JavaScript files passed `node --check`; `git diff --check` passed. Phase 2.8.2 focused source assertions passed 13/13. A lightweight Node harness passed legacy migration and mode-isolation checks: an old `health:72, armor:18` save initialized both slots, Open World changes persisted as `41/3`, Story changes persisted as `96/44`, and restoring each mode returned only that mode’s values. No Playwright/browser infrastructure was installed or modified. No emulator or physical-device testing was performed; Android verification will be reported only from the Actions build and artifact inspection.

## Phase 2.8.3 hotfix

### Root causes

The loading label was only a visual state. Title click/touch, keyboard, and global title gesture paths could still run before the boot sequence had completed, so repeated or accidental touchscreen input could advance past the loading splash. The cinematic skip path also invoked the synchronous `GAME.save()` directly from scene teardown. Serializing the full save and writing it to `localStorage` on the skip/completion input stack delayed the first playable Open World frame.

### Focused implementation

`main.js` now initializes `GAME.bootReady` as false and sets it only after world construction, system initialization, the uncull/render warm-up, and `GAME.hud.titleReady()` have completed. Title presses, global title gestures, and `GAME.startGame()` reject requests before that state is true; the existing second-splash menu flow and normal mode buttons remain unchanged. Existing touch text updates already required the loading class to be absent, so no touch-control redesign was needed.

The Open World intro callback now marks `prefs.openWorldIntro` immediately, queues the existing synchronous save for the next task, and ignores a duplicate callback after the flag is set. `scenes.js` clears a scene completion callback before invoking it, making skip/completion delivery one-shot. Scene skip still only tears down the current scene; it does not rebuild the city, reload assets, or initialize a second Three.js world.

### Verification

All project JavaScript files passed `node --check`; `git diff --check` passed. Focused Phase 2.8.3 source assertions passed 11/11, covering boot readiness ordering, title/start guards, loading-state touch behavior, deferred one-time intro saving, one-shot scene completion, skip routing, and absence of city rebuild/asset reload in the skip path. No Playwright, Chromium, or other dependencies were installed. No emulator or physical-device test was performed; device-level behavior remains unverified, and Android verification is limited to the existing Actions APK workflow and artifact inspection.

## Phase 2.8.4 hotfix

### Root causes

The loading label and `GAME.bootReady` guard did not cover the full pointer lifecycle: a touch or pointer begun during the first splash could remain in the event stream and reach the second-splash click/touch path after readiness. The RUN control was implemented as a button-local toggle and did not own a touch identifier, while the movement stick had separate touch ownership. Navigation was a single global destination, so a manual Open World/guide/Lola destination could coexist with a newly active mission route unless it was explicitly cleared at the objective boundary.

### Focused implementation

`main.js` now tracks active splash pointers in a transition state machine. Readiness arms the second splash only when no earlier pointer remains active; click activation requires a fresh post-ready pointer, while keyboard activation remains available once armed. The direct title `touchend` starter was removed from `hud.js`, preventing a loading touch from replaying into the next screen. `hud.js` exposes navigation mode ownership and resets the destination when mode ownership changes; `main.js` resets it at mode selection; and `missions.js` clears stale manual destinations when a mission objective becomes active. Existing mission progress, route-point rendering, and save data remain intact.

`touch.js` now tracks each button’s active touch identifiers and releases only its own pointers. RUN is a held control rather than a latch, so it independently sets sprint while held, releases cleanly, and does not affect joystick direction. `cast.js` and narrative fallbacks now identify the protagonist as Jaymoh. Player-facing title strings and the Capacitor display name use `GTA: Neon I`; package ID `com.gta.neoni.game` and compatibility save key `neonMayhemSave` are unchanged.

### Verification

All JavaScript files passed `node --check`; `git diff --check` passed; and `test/phase284-hotfix.js` passed. The harness checks the splash transition barrier, repeated mode transitions with exactly one Story navigation target, independent RUN touch ownership, Jaymoh branding, official title branding, package ID preservation, and save-key compatibility. No Playwright, Chromium, or unnecessary dependencies were installed. No emulator or physical-device test was performed; Android verification is limited to the existing GitHub Actions APK workflow and artifact inspection.

## New authorized post-2.8.4 hotfix: RUN-forward movement and 3D faces

### Root causes

The held mobile RUN flag enabled sprint but supplied no movement vector, so holding RUN without the left movement joystick produced no locomotion. World characters were created through a shared box-head pedestrian builder, but that head had no 3D facial parts; named portraits did not address the world meshes used by Jaymoh, story and mission characters, pedestrians, drivers, cops, and displays.

### Focused implementation

`player.js` now supplies a forward movement fallback when mobile RUN is held and the accumulated keyboard, joystick, and gamepad direction is effectively zero. The fallback uses Jaymoh's current facing direction through the existing movement integration, targets the existing sprint speed, and yields to any real joystick direction so the left stick still steers while RUN is held.

`peds.js` now adds a shared-resource 3D face group to every `buildPedMesh()` result. Each character receives skin-colored ears and nose, white eyes with dark pupils, hair-colored eyebrows, and a visible dark mouth. Because the builder is used by the player, named scene characters, mission NPCs, pedestrians, cops, vehicle drivers, interiors, shops, and heist characters, the feature set applies across all identified humanoid construction paths without changing save data, missions, wardrobe APIs, or offline behavior.

### Verification

All JavaScript files passed `node --check`; `git diff --check` passed; and the extended dependency-free `test/phase284-hotfix.js` harness passed. The harness now checks the RUN-alone forward fallback, the shared facial-feature builder, and all five required feature categories: eyebrows, eyes, nose, mouth, and ears. No emulator or physical-device test was performed; Android validation is limited to the GitHub Actions build and artifact inspection described below.
