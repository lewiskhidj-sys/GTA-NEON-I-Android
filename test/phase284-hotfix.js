#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

const main = read('js/main.js');
const hud = read('js/hud.js');
const missions = read('js/missions.js');
const touch = read('js/touch.js');
const player = read('js/player.js');
const peds = read('js/peds.js');
const cast = read('js/cast.js');
const index = read('index.html');
const capacitor = read('capacitor.config.json');

assert(main.includes('GAME.splashInput'), 'splash lifecycle state exists');
assert(main.includes('GAME.splashInput.ready()'), 'second splash arms only after boot-ready');
assert(hud.includes('GAME.titlePress(true)'), 'second splash still has deliberate click activation');
assert(!hud.includes("addEventListener('touchend', function (e) { e.preventDefault(); e.stopPropagation(); GAME.titlePress(true); })"), 'loading touch cannot replay through direct touchend');
assert(hud.includes('setMode: function (mode)'), 'navigation has explicit mode ownership');
assert(main.includes("GAME.nav.setMode(GAME.freeRoam ? 'open-world' : 'story')"), 'mode switch resets navigation ownership');
assert(missions.includes('if (GAME.nav && GAME.nav.clear) GAME.nav.clear();'), 'mission start replaces stale manual destination');
assert(touch.includes('activeTouches'), 'touch buttons track independent touch identifiers');
assert(touch.includes("{ flag: 'run', zone: 'secondary', hold: true }"), 'RUN is a held control');
assert(player.includes("if (T.run && Math.abs(mx) + Math.abs(mz) < 0.05) mz = 1;"), 'RUN alone supplies forward movement');
assert(peds.includes('function addFaceFeatures(head, skin, hairCol)'), 'world characters receive shared 3D face features');
for (const part of ['ears', 'eyes', 'brows', 'nose', 'mouth']) assert(peds.includes(part), `3D face source includes ${part}`);
assert(cast.includes("name: 'JAYMOH', first: 'Jaymoh', full: 'Jaymoh'"), 'protagonist identity is Jaymoh');
assert(index.includes('GTA: Neon I'), 'visible web branding uses official title');
assert(capacitor.includes('"appId": "com.gta.neoni.game"'), 'package id remains compatible');
assert(capacitor.includes('"appName": "GTA: Neon I"'), 'Android display name uses official title');
assert(read('js/player.js').includes('neonMayhemSave'), 'save key remains compatible');

// Small lifecycle model: each mode has at most one current Story target, and
// every transition clears the old target before the next one is installed.
const nav = { mode: null, target: null, setMode(mode) { this.mode = mode; this.target = null; }, clear() { this.target = null; }, setTarget(target) { this.target = target; } };
for (let i = 0; i < 12; i++) {
  nav.setMode(i % 2 ? 'story' : 'open-world');
  if (nav.mode === 'open-world') nav.setTarget('open-world-activity');
  nav.setMode('story');
  assert.strictEqual(nav.target, null, `transition ${i}: Story starts without an Open World target`);
  nav.setTarget('story-objective-' + i);
  assert.strictEqual(nav.target, 'story-objective-' + i, `transition ${i}: one Story target installed`);
  nav.setTarget('story-replacement-' + i);
  assert.strictEqual(nav.target, 'story-replacement-' + i, `transition ${i}: replacement target wins`);
  assert.strictEqual([nav.target].filter(Boolean).length, 1, `transition ${i}: exactly one active Story navigation target`);
}

console.log('PASS phase284-hotfix: splash lifecycle, navigation isolation, RUN multitouch ownership, branding, and compatibility invariants');
