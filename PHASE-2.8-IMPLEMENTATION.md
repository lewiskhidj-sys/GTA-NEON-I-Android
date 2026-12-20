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
