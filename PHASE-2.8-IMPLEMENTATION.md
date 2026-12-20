# Phase 2.8 implementation

Phase 2.8 keeps the Phase 2.7 Three.js r128/Capacitor architecture and adds additive preference migration, persistent Open World entry, continuous Story mode, shared marker eligibility, safe runtime cleanup, once-only Story reward claims, and a reusable Costa Rosa 3D opening scene.

The existing airplane prologue remains the Story-mode introduction. Open World has its own first-entry cinematic, saved in `prefs.openWorldIntro`, with immediate scene skip and safe cancellation on exit. Browser automation was not installed or retried; validation is limited to source checks and Android packaging.
