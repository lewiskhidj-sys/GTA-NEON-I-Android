#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

const city = read('js/city.js');
const player = read('js/player.js');
const touch = read('js/touch.js');
const hud = read('js/hud.js');

assert(city.includes('arch: new GeoBatch()'), 'architectural details use one reusable batch');
assert(city.includes('function addArchitecturalDetail'), 'architectural detail module is reusable');
for (const style of ['downtown', 'coastal', 'harbor', 'residential']) {
  assert(city.includes("'" + style + "'"), `architectural style exists: ${style}`);
}
assert(city.includes('city.archDetailMesh = addMesh'), 'architectural batch is attached as one scene mesh');
assert(city.includes('new THREE.InstancedMesh(frondGeo'), 'palm fronds remain instanced');
assert(city.includes('addSolid(pp.x, pp.z, 0.8, 0.8, 6'), 'palm placement retains authoritative solids');
assert(city.includes('new THREE.InstancedMesh(poleGeo'), 'streetlights remain instanced');
assert(city.includes('new THREE.InstancedMesh(benchB.build()'), 'benches remain instanced');
assert(city.includes("addSolid(benches[bb].x, benches[bb].z"), 'bench placement retains authoritative solids');

assert(player.includes('if (!car || car.dead || P.inCar || P.entering) return false;'), 'entry rejects invalid or already-entering player state');
assert(player.includes('P.inCar = true;'), 'seating sets authoritative in-car state');
assert(player.includes('P.inCar = false;'), 'exit clears authoritative in-car state');
assert(player.includes('P.car = null;'), 'exit clears authoritative vehicle reference');
assert(touch.includes('var inCar = P.inCar;'), 'touch controls derive from authoritative player state');
assert(touch.includes('if (carNow !== lastCarRef)'), 'touch controls release on vehicle transition');
assert(touch.includes('for (var c = 0; c < carBtns.length; c++) setDisplay(carBtns[c], \'none\');'), 'vehicle controls are hidden while on foot');
assert(hud.includes("el['weapon-row'].style.display = P.inCar ? 'none' : 'flex';"), 'HUD weapon row follows authoritative vehicle state');

console.log('PASS phase291-corrective: architectural batching, palm and furniture instancing, vehicle-state gating, HUD cleanup, and placement-solid invariants');
