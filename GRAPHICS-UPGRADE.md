# GTA NEON I graphics update

## What changed

GTA NEON I was already a real 3D game: its original project uses Three.js r128, WebGL, perspective cameras, procedural low-poly geometry, materials, lighting, a city and two islands, 3D vehicles and characters, and touch controls. This update preserves that engine and gameplay rather than replacing the working project with a new renderer.

The added presentation layer provides soft, height-aware contact shadows beneath the player and the vehicle they are driving, plus a restrained cyan-to-magenta underglow beneath vehicles at dusk and night. These effects follow the existing actor position, heading, ground or water surface, and height. They are render-only; they do not change collision geometry, physics, mission logic, camera controls, input, or save data.

The effects use two reusable 64×64 procedural radial CanvasTextures and three small transparent ground planes, with depth writes disabled and additive blending for the glow. They add no external assets, libraries, lights, shadow maps, or post-processing pipeline. The implementation is isolated in `js/visuals.js`, initialized by `js/main.js`, and loaded by `index.html`.

## Technology and mobile considerations

- Three.js r128 with WebGL 2 where available; plain JavaScript and the existing vendored Three.js library.
- Canvas 2D radial gradients are used to create the procedural textures at runtime.
- No build step, package install, or new runtime dependency is required.
- Existing mobile touch controls and quality safeguards remain in place. Rendering stays within the game's existing DPR cap, and the new effects reuse their geometry and textures rather than allocating per frame.

## Launch in Android Chrome

For a quick local test, connect the Android phone and the computer serving the project to the same Wi-Fi network. From the project directory on the computer, run:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Find the computer's LAN IPv4 address in its network settings (for example, `192.168.1.25`), then open `http://192.168.1.25:8000/` in Chrome on Android. If the page cannot connect, check that the computer firewall permits port 8000 and that the Wi-Fi network allows devices to communicate. Use a static HTTPS host such as GitHub Pages for a persistent public link. On the phone, play in landscape for the full driving layout; use the on-screen stick, drag the right side to look, and tap the game buttons. Start with a tap to satisfy browser audio/autoplay restrictions.

## Screenshots

- [Desktop nighttime city gameplay](media/shots/neon-mayhem-desktop-city.png) — 1280×720.
- [Mobile landscape gameplay and touch HUD](media/shots/neon-mayhem-mobile-landscape.png) — 2532×1170 capture at 3× device-pixel ratio; the WebGL drawing buffer is capped by the game's mobile pixel-ratio limit.

## Verification and limitations

The included headless Chromium/SwiftShader smoke test passed with no page or console errors, no external network requests, stable geometry counts, and one WebGL context. The full story suite also passed with clean-console checks. The isolated regression suite passed all but one speed-cheat timing assertion: it measured `base=0`, `fast=0.5`, `slow=0.5`, and `again=1`, rather than the expected base/fast values. This reproduced when run alone, so it is not explained by overlap with the story suite. The change is confined to render-time visuals and does not edit the time-scale or cheat logic; an untouched-source baseline run was not available, so this remains an unresolved test issue rather than being claimed as pre-existing. Every other reported regression check passed.

The mobile layout and touch controls were checked in Chromium using an 844×390 landscape viewport with DPR 3. Synthetic touch events exercised GAS press/release and joystick move/release, including returning the controls to neutral, without browser errors. The game was not run on physical Android hardware, so this does not substitute for device-specific testing across Android GPU drivers, memory limits, Chrome versions, and thermal/battery behavior. Headless rendering used SwiftShader software graphics; observed rates (about 20 fps desktop and 17 fps mobile) are not representative of a phone GPU and should not be interpreted as expected Android performance. The effects intentionally do not add real-time shadow maps, planar reflections, bloom, or other expensive post-processing; the underlying city, characters, vehicles, perspective camera, and lighting remain the original Three.js 3D implementation.
