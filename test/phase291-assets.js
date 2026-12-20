#!/usr/bin/env node
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const utils = fs.readFileSync(path.join(root, 'js/utils.js'), 'utf8');
const city = fs.readFileSync(path.join(root, 'js/city.js'), 'utf8');

const context = { console, Math, Object, Array, Float32Array, Int32Array };
context.window = context;
vm.runInNewContext(utils, context, { filename: 'js/utils.js' });
const assets = context.GAME.assets;
assert(assets && typeof assets.register === 'function', 'asset registry is available without dependencies');
const entry = assets.register('test.environment', {
  category: 'environment',
  fallback: 'procedural-fallback',
  quality: { low: 'low-model', medium: 'medium-model', high: 'high-model' },
  lod: [{ distance: 0, asset: 'near-model' }, { distance: 50, asset: 'medium-model' }, { distance: 150, asset: 'distant-model' }]
});
assert.strictEqual(entry.category, 'environment', 'category metadata is retained');
assert.strictEqual(assets.select('test.environment', 5, 'high'), 'near-model', 'near LOD selected');
assert.strictEqual(assets.select('test.environment', 75, 'medium'), 'medium-model', 'medium LOD selected');
assert.strictEqual(assets.select('test.environment', 250, 'low'), 'distant-model', 'distant LOD selected consistently');
assert.strictEqual(assets.select('missing.environment', 0, 'high'), null, 'missing identifiers resolve safely');
const fallback = assets.register('test.fallback', { category: 'vegetation', fallback: 'procedural-palm', quality: { low: 'procedural-palm', medium: 'procedural-palm', high: 'unavailable' } });
assert.strictEqual(assets.select('test.fallback', 0, 'low'), 'procedural-palm', 'procedural fallback is selectable');
let geometryDisposed = 0, materialDisposed = 0;
const rootNode = { traverse(fn) { fn({ geometry: { dispose() { geometryDisposed++; }, userData: {} }, material: { dispose() { materialDisposed++; }, userData: {} } }); fn({ geometry: { dispose() { throw new Error('shared geometry disposed'); }, userData: { shared: true } }, material: { dispose() { throw new Error('shared material disposed'); }, userData: { shared: true } } }); } };
assets.dispose(rootNode);
assert.strictEqual(geometryDisposed, 1, 'non-shared geometry is disposed');
assert.strictEqual(materialDisposed, 1, 'non-shared material is disposed');

assert(city.includes("city.environment.road"), 'city registers the road visual family');
assert(city.includes("city.environment.sidewalk"), 'city registers the sidewalk visual family');
assert(city.includes('roadDetail: new GeoBatch()'), 'road details use one reusable batch');
assert(city.includes('city.roadDetailMesh = addMesh'), 'batched road detail is attached to the scene');
assert(city.includes('Visual-only slab seams'), 'sidewalk seams are explicitly visual-only');
assert(city.includes('SpatialHash'), 'city retains authoritative spatial collision structures');

console.log('PASS phase291-assets: registration, category metadata, near/medium/distant LOD, fallback, disposal, and batched city-detail invariants');
