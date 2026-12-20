
## Phase 2.8.1 hotfix

### Root causes

The Open World startup path correctly launched the Costa Rosa cinematic, but `missions.js` independently advanced its three-second `storyIntro()` timer in every mode. That function could call the first-day guide, Lola, and Story-facing guidance after the cinematic. The guide itself also had no Open World guard, and Lola’s automatic first tips plus the heist nudge could still speak in free roam. Mode exit cleanup reset ordinary mission state but did not centrally clear all guide, stranger, heist, route, and temporary HUD runtime state.

### Focused implementation

The hotfix keeps the existing Three.js r128, save format, progression ledger, missions, vehicles, cinematic, Capacitor packaging, and offline architecture. `missions.js` now blocks the automatic Story introduction in Open World and resets its transient intro timer during mode cleanup. `guide.js` rejects Open World offers/starts/updates and exposes a runtime-only cleanup hook. `lola.js` suppresses unsolicited first tips in Open World while leaving manual Lola interaction available. `heist.js` blocks its automatic nudge in Open World and exposes non-destructive cleanup; `strangers.js` exposes equivalent runtime cleanup. `main.js` invokes these hooks, clears navigation, and retains saved Story progress. No completion, cash, checkpoint, or reward data is erased.

Player-facing Story-mode naming now uses `STORY` in the main menu, mode status, manual headings/instructions, and the progress row; internal JavaScript identifiers such as `menu-missions` and `GAME.selectMode('missions')` remain unchanged for compatibility.

### Verification

All project JavaScript files passed `node --check`. `git diff --check` passed. Focused source assertions passed (13/13), covering Open World blocking of Story intro, guide, Lola tips, and heist nudges; centralized guide/stranger/heist/navigation cleanup; and Story label consistency. No Playwright/browser dependencies were installed or investigated. No emulator or physical-device test was performed in this environment; Android verification is limited to the existing Actions APK workflow and artifact inspection after the hotfix build.
