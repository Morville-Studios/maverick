'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const crypto = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { validate, revision, applyOperation, recover, renderGenerated, planUpgrade, diagnoseProject, diagnosticEntry } = require('../lib/project.cjs');
const { makePng } = require('./png-fixture.cjs');
const { makeWav } = require('./wav-fixture.cjs');
const { makeTtf } = require('./ttf-fixture.cjs');

test('checked code operations edit authored TypeScript while protecting generated and outside files', t => {
  const root = project(t);
  const relative = 'src/game/MyGame.ts';
  const before = fs.readFileSync(path.join(root, relative));
  const index = validate(root).index;
  const bundle = { schemaVersion: 2, codePaths: true, expectedRevision: revision(root),
    expectedFiles: { [relative]: crypto.createHash('sha256').update(before).digest('hex') }, index,
    writes: [{ path: relative, contentBase64: Buffer.from(before.toString('utf8') + '\n// authored in Maverick\n').toString('base64') }], deletes: [] };
  const stale = structuredClone(bundle); stale.expectedFiles[relative] = '0'.repeat(64);
  assert.throws(() => applyOperation(root, stale), /Project file changed/);
  assert.deepEqual(fs.readFileSync(path.join(root, relative)), before);
  for (const unsafe of ['src/generated/registerProject.ts', '../outside.ts', 'src/game/../generated/registerProject.ts', 'package.json']) {
    const bad = structuredClone(bundle); bad.writes[0].path = unsafe; bad.expectedFiles = { [unsafe]: null };
    assert.throws(() => applyOperation(root, bad), /Invalid operation path|Code path|non-canonical/);
  }
  const remove = structuredClone(bundle); remove.writes = []; remove.deletes = [relative];
  assert.throws(() => applyOperation(root, remove), /cannot delete/);
  assert.deepEqual(fs.readFileSync(path.join(root, relative)), before);
  applyOperation(root, bundle);
  assert.match(fs.readFileSync(path.join(root, relative), 'utf8'), /authored in Maverick/);
  assert.deepEqual(validate(root).index, index);
  assert.throws(() => applyOperation(root, bundle), /Project file changed/);
});

test('project diagnostics identify validation and TypeScript failures by resource and path', t => {
  const root = project(t);
  const index = validate(root).index;
  assert.deepEqual(diagnosticEntry(index, 'typecheck', 'src/content/objects/Marker.ts(12,4): error TS2304: Cannot find name x.'), {
    stage: 'typecheck', resourceId: 'object:marker', path: 'src/content/objects/Marker.ts', line: 12, column: 4,
    code: 'TS2304', message: 'Cannot find name x.',
  });
  assert.deepEqual(diagnosticEntry(index, 'build', 'Could not resolve "./Missing" from "src/game/MyGame.ts"'), {
    stage: 'build', resourceId: 'project:sample-game', path: 'src/game/MyGame.ts',
    message: 'Could not resolve "./Missing" from "src/game/MyGame.ts"',
  });
  assert.equal(diagnosticEntry(index, 'build', 'Unknown bundler failure').path, 'package.json');
  const indexPath = path.join(root, 'maverick.project.json');
  const broken = structuredClone(index);
  broken.resources.find(item => item.kind === 'scene').mapId = 'missing';
  fs.writeFileSync(indexPath, JSON.stringify(broken, null, 2) + '\n');
  const { report, path: reportPath } = diagnoseProject(root);
  assert.equal(report.entries.length, 1);
  assert.equal(report.entries[0].resourceId, 'scene:starter');
  assert.equal(report.entries[0].path, 'src/content/scenes/starter.scene.json');
  assert.deepEqual(JSON.parse(fs.readFileSync(reportPath)), report);
  assert.match(reportPath, /\.artifacts[\\/]diagnostics\.json$/);
  const missing = structuredClone(index);
  missing.resources.find(item => item.kind === 'spritesheet').asset = 'src/content/spritesheets/missing.png';
  fs.writeFileSync(indexPath, JSON.stringify(missing, null, 2) + '\n');
  const assetReport = diagnoseProject(root).report;
  assert.equal(assetReport.entries[0].resourceId, 'spritesheet:marker');
  assert.equal(assetReport.entries[0].path, 'src/content/spritesheets/missing.png');
});

function managedFontBundle(root, style, font = makeTtf()) {
  const index = structuredClone(validate(root).index);
  const data = `src/content/fonts/${style.id}.font.json`, asset = `src/content/fonts/${style.id}.ttf`;
  index.resources.push({ kind: 'font', id: style.id, format: 'maverick-font-v1', data, asset });
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [data]: null, [asset]: null }, index,
    writes: [{ path: data, contentBase64: Buffer.from(JSON.stringify(style)).toString('base64') }, { path: asset, contentBase64: font.toString('base64') }], deletes: [] };
}

function managedUiBundle(root, layout) {
  const index = structuredClone(validate(root).index);
  const data = `src/content/ui/${layout.id}.ui.json`;
  index.resources.push({ kind: 'ui', id: layout.id, format: 'maverick-ui-v1', data });
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [data]: null }, index,
    writes: [{ path: data, contentBase64: Buffer.from(JSON.stringify(layout)).toString('base64') }], deletes: [] };
}

test('v4 UI layouts require explicit upgrade and validate before transactional registration', t => {
  const root = projectV3(t);
  const before = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const plan = planUpgrade(root);
  assert.equal(plan.index.schemaVersion, 4);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), before);
  assert.throws(() => applyOperation(root, plan), /schema change requires upgrade:project/);
  applyOperation(root, plan, { upgrade: true });
  const layout = { schemaVersion: 1, id: 'title', referenceSize: { width: 640, height: 360 }, nodes: [
    { id: 'background', type: 'panel', bounds: { x: 0, y: 0, width: 640, height: 360 }, color: '#101820', anchors: { horizontal: 'stretch', vertical: 'stretch' } },
    { id: 'heading', type: 'label', bounds: { x: 30, y: 30, width: 300, height: 50 }, text: 'Maverick', fontId: 'default' },
    { id: 'play', type: 'button', bounds: { x: 30, y: 100, width: 120, height: 36 }, text: 'Play', command: 'start', focusOrder: 1 },
  ] };
  const invalid = structuredClone(layout); invalid.nodes[2].id = 'heading';
  assert.throws(() => applyOperation(root, managedUiBundle(root, invalid)), /duplicate widget ID/);
  const badOrder = structuredClone(layout); badOrder.nodes[2].focusOrder = -1;
  assert.throws(() => applyOperation(root, managedUiBundle(root, badOrder)), /focusOrder/);
  const noninteractiveOrder = structuredClone(layout); noninteractiveOrder.nodes[0].focusOrder = 0;
  assert.throws(() => applyOperation(root, managedUiBundle(root, noninteractiveOrder)), /focusOrder/);
  const noReference = structuredClone(layout); delete noReference.referenceSize;
  assert.throws(() => applyOperation(root, managedUiBundle(root, noReference)), /missing referenceSize/);
  const badAnchor = structuredClone(layout); badAnchor.nodes[0].anchors.horizontal = 'diagonal';
  assert.throws(() => applyOperation(root, managedUiBundle(root, badAnchor)), /invalid anchors/);
  const badReference = structuredClone(layout); badReference.referenceSize.width = 0;
  assert.throws(() => applyOperation(root, managedUiBundle(root, badReference)), /invalid referenceSize/);
  const missingFont = structuredClone(layout); missingFont.nodes[1].fontId = 'unknown';
  assert.throws(() => applyOperation(root, managedUiBundle(root, missingFont)), /unknown font unknown/);
  assert.equal(fs.existsSync(path.join(root, 'src/content/ui/title.ui.json')), false);
  applyOperation(root, managedUiBundle(root, layout));
  const checked = validate(root);
  assert.match(checked.generated, /getManagedUILayout/);
  assert.match(checked.generated, /uiData0/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'src/content/ui/title.ui.json'))), layout);
});

test('v4 upgrade retains v3 map, sound and font generated imports', t => {
  const root = projectV3(t);
  applyOperation(root, mapBundle(root, sampleMap()));
  applyOperation(root, managedSoundBundle(root, { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 1, loop: false }));
  applyOperation(root, managedFontBundle(root, { schemaVersion: 1, id: 'heading', size: '24px', color: '#ffffff', weight: 'normal', style: 'normal' }));
  applyOperation(root, planUpgrade(root), { upgrade: true });
  const checked = validate(root);
  assert.equal(checked.index.schemaVersion, 4);
  assert.match(checked.generated, /getManagedMapData/);
  assert.match(checked.generated, /getManagedSound/);
  assert.match(checked.generated, /getManagedFont/);
});

test('managed TTF font checks style and tables before transactional registration', t => {
  const root = project(t), style = { schemaVersion: 1, id: 'heading', size: '24px', color: '#ffffff', weight: 'bold', style: 'normal' };
  const original = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const badTtf = Buffer.from(makeTtf()); badTtf.writeUInt32BE(badTtf.length + 10, 12 + 8);
  assert.throws(() => applyOperation(root, managedFontBundle(root, style, badTtf)), /invalid or duplicate TrueType table/);
  const badStyle = managedFontBundle(root, { ...style, size: '0px' });
  assert.throws(() => applyOperation(root, badStyle), /invalid font style metadata/);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), original);
  assert.equal(fs.existsSync(path.join(root, 'src/content/fonts/heading.ttf')), false);
  applyOperation(root, managedFontBundle(root, style));
  const checked = validate(root);
  assert.match(checked.generated, /preloadManagedFonts/);
  assert.match(checked.generated, /getManagedFont/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'src/content/fonts/heading.font.json'))), style);
});

function managedSoundBundle(root, cue, wav = makeWav()) {
  const index = structuredClone(validate(root).index);
  const data = `src/content/audio/${cue.id}.sound.json`, asset = `src/content/audio/${cue.id}.wav`;
  index.resources.push({ kind: 'sound', id: cue.id, format: 'maverick-sound-v1', data, asset });
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [data]: null, [asset]: null }, index,
    writes: [{ path: data, contentBase64: Buffer.from(JSON.stringify(cue)).toString('base64') }, { path: asset, contentBase64: wav.toString('base64') }], deletes: [] };
}

test('managed PCM sound validates before write and generates registration', t => {
  const root = project(t);
  const cue = { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 0.8, loop: false };
  const bundle = managedSoundBundle(root, cue);
  const before = fs.readFileSync(path.join(root, 'maverick.project.json'));
  assert.throws(() => applyOperation(root, managedSoundBundle(root, cue, Buffer.from('not a WAV'))), /RIFF\/WAVE/);
  const bad = structuredClone(bundle); bad.writes[0].contentBase64 = Buffer.from(JSON.stringify({ ...cue, volume: 2 })).toString('base64');
  assert.throws(() => applyOperation(root, bad), /invalid cue metadata/);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), before);
  assert.equal(fs.existsSync(path.join(root, bundle.writes[1].path)), false);
  applyOperation(root, bundle);
  const checked = validate(root);
  assert.match(checked.generated, /getManagedSound/);
  assert.match(checked.generated, /soundUrl0/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, bundle.writes[0].path))), cue);
  assert.throws(() => applyOperation(root, bundle), /Project index changed/);
});

test('SC-MAV-AUDIO-01 generated music preserves exclusive loop markers against PCM metadata', t => {
  const root = project(t);
  const region = { version:1, sampleRate:8000, startFrame:100, endFrame:800, crossfadeFrames:32 };
  const cue = { schemaVersion:1, id:'theme', role:'music', volume:0.5, loop:true, region };
  for (const invalid of [{loop:false},{role:'sfx'},{region:null},
      ...[{version:2},{sampleRate:44100},{startFrame:-1},{endFrame:801},{crossfadeFrames:101},
        {crossfadeFrames:1},{endFrame:132},{startFrame:100.5}].map(change=>({region:{...region,...change}}))]) {
    assert.throws(()=>applyOperation(root,managedSoundBundle(root,{...cue,...invalid})),/invalid music region/);
  }
  applyOperation(root,managedSoundBundle(root,cue));
  const text = validate(root).generated;
  assert.match(text,/MusicLoopRegion/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root,'src/content/audio/theme.sound.json'))).region,region);
});

test('managed sound cue accepts routing defaults and rejects invalid spatial or music metadata', t => {
  const root = project(t);
  const cue = { schemaVersion: 1, id: 'market', role: 'sfx', volume: 0.8, loop: false, bus: 'ambience',
    spatial: { source: { x: 128, y: 64 }, maxDistance: 600, panRange: 300 } };
  for (const [change, expected] of [
    [data => { data.bus = 'master'; }, /invalid SFX bus/],
    [data => { data.spatial.source.x = Infinity; }, /invalid spatial source/],
    [data => { data.spatial.maxDistance = 0; }, /invalid spatial source/],
    [data => { data.crossfadeSeconds = 1; }, /invalid music crossfade/],
  ]) {
    const invalid = structuredClone(cue); change(invalid);
    assert.throws(() => applyOperation(root, managedSoundBundle(root, invalid)), expected);
  }
  assert.equal(fs.existsSync(path.join(root, 'src/content/audio/market.sound.json')), false);
  applyOperation(root, managedSoundBundle(root, cue));
  const checked = validate(root);
  assert.match(checked.generated, /export type ManagedSoundCue/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'src/content/audio/market.sound.json'))), cue);
});

function managedMediaBundle(root, sheet, clip, png = makePng()) {
  const index = structuredClone(validate(root).index);
  const sheetPath = 'src/content/spritesheets/fighter.frames.json';
  const imagePath = 'src/content/spritesheets/fighter.png';
  const clipPath = 'src/content/animations/fighter-attack.json';
  index.resources.push({ kind: 'spritesheet', id: 'fighter', format: 'maverick-frames-v1', data: sheetPath, asset: imagePath });
  index.resources.push({ kind: 'animation', id: 'fighter-attack', format: 'maverick-clip-v1', data: clipPath });
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [sheetPath]: null, [imagePath]: null, [clipPath]: null }, index,
    writes: [{ path: sheetPath, contentBase64: Buffer.from(JSON.stringify(sheet)).toString('base64') },
      { path: imagePath, contentBase64: png.toString('base64') },
      { path: clipPath, contentBase64: Buffer.from(JSON.stringify(clip)).toString('base64') }], deletes: [] };
}

function sampleManagedMedia() {
  return {
    sheet: { schemaVersion: 1, id: 'fighter', image: { width: 96, height: 64 }, renderScale: 2, frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 64 }, pivot: { x: 16, y: 56 }, regions: [{ id: 'body', role: 'body', x: 8, y: 8, width: 16, height: 48 }, { id: 'hurt', role: 'hurt', x: 4, y: 2, width: 24, height: 54 }] },
      { id: 'attack', rect: { x: 48, y: 0, width: 48, height: 64 }, pivot: { x: 16, y: 56 }, regions: [{ id: 'body', role: 'body', x: 8, y: 8, width: 16, height: 48 }, { id: 'hit', role: 'hit', x: 30, y: 12, width: 22, height: 16 }] },
    ] },
    clip: { schemaVersion: 1, id: 'fighter-attack', sheet: 'fighter', frames: ['idle', 'attack'], fps: 8, loop: false },
  };
}

test('advanced managed UI validates scroll, dialog and indexed nine-slice before checked save', t => {
  const root = project(t);
  while (validate(root).index.schemaVersion < 4) applyOperation(root, planUpgrade(root), { upgrade: true });
  const { sheet, clip } = sampleManagedMedia();
  applyOperation(root, managedMediaBundle(root, sheet, clip));
  const layout = { schemaVersion: 1, id: 'advanced', nodes: [
    { id: 'skin', type: 'panel', bounds: { x: 0, y: 0, width: 180, height: 120 }, nineSlice: { frame: 'fighter/idle', border: 8 } },
    { id: 'list', type: 'scroll', bounds: { x: 10, y: 10, width: 100, height: 60 }, contentHeight: 160, children: ['item'] },
    { id: 'item', type: 'button', bounds: { x: 12, y: 100, width: 80, height: 24 }, text: 'Pick', command: 'pick' },
    { id: 'story', type: 'dialog', bounds: { x: 10, y: 130, width: 220, height: 90 }, text: 'Hello', speaker: 'Guide', choices: [{ label: 'Yes', command: 'yes' }] },
  ] };
  for (const [change, expected] of [
    [data => { data.nodes[0].nineSlice.frame = 'fighter/missing'; }, /unknown nine-slice frame/],
    [data => { data.nodes[0].nineSlice.border = 17; }, /border exceeds center/],
    [data => { data.nodes[1].children = ['missing']; }, /scroll child/],
    [data => { data.nodes[3].choices[0].command = 'Bad'; }, /invalid dialog/],
  ]) {
    const invalid = structuredClone(layout); change(invalid);
    assert.throws(() => applyOperation(root, managedUiBundle(root, invalid)), expected);
    assert.equal(fs.existsSync(path.join(root, 'src/content/ui/advanced.ui.json')), false);
  }
  applyOperation(root, managedUiBundle(root, layout));
  assert.equal(validate(root).index.resources.some(item => item.kind === 'ui' && item.id === 'advanced'), true);
});

test('directional clips, event windows and region filters validate before checked media save', t => {
  const root = project(t);
  const { sheet, clip } = sampleManagedMedia();
  sheet.frames[1].regions[1].layer = 4;
  sheet.frames[1].regions[1].mask = 2;
  clip.directions = { west: ['attack', 'idle'] };
  clip.events = [{ id: 'strike', startFrame: 1, endFrame: 1 }];
  const invalidDirection = structuredClone(clip); invalidDirection.directions.west = ['missing'];
  assert.throws(() => applyOperation(root, managedMediaBundle(root, sheet, invalidDirection)), /missing frame/);
  const invalidWindow = structuredClone(clip); invalidWindow.events[0].endFrame = 2;
  assert.throws(() => applyOperation(root, managedMediaBundle(root, sheet, invalidWindow)), /invalid event window/);
  const invalidMask = structuredClone(sheet); invalidMask.frames[1].regions[1].mask = -1;
  assert.throws(() => applyOperation(root, managedMediaBundle(root, invalidMask, clip)), /invalid or duplicate region/);
  assert.equal(fs.existsSync(path.join(root, 'src/content/animations/fighter-attack.json')), false);
  applyOperation(root, managedMediaBundle(root, sheet, clip));
  const checked = validate(root);
  assert.match(checked.generated, /data\.directions/);
  assert.match(checked.generated, /events: data\.events/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, 'src/content/animations/fighter-attack.json'), 'utf8')).events, clip.events);
});

function mapBundle(root, mapData) {
  const index = structuredClone(validate(root).index);
  const relative = 'src/content/maps/courtyard.map.json';
  index.resources.push({ kind: 'map', id: 'courtyard', format: 'maverick-map-v1', data: relative });
  index.resources.find(item => item.kind === 'scene' && item.id === 'starter').mapId = 'courtyard';
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [relative]: null }, index,
    writes: [{ path: relative, contentBase64: Buffer.from(JSON.stringify(mapData)).toString('base64') }], deletes: [] };
}

function sampleMap() {
  return { schemaVersion: 1, id: 'courtyard', orientation: 'isometric', columns: 3, rows: 2, tileWidth: 64, tileHeight: 32,
    origin: { x: 160, y: 16 }, palette: [{ id: 'grass', sprite: 'legacy-grass', solid: false }, { id: 'stone', sprite: 'legacy-stone', solid: true }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: false, data: ['grass', 'grass', 'grass', 'grass', 'grass', 'grass'] },
      { id: 'walls', visible: true, alpha: 1, collisionEnabled: true, data: [null, 'stone', null, null, null, null] }] };
}

test('v5 upgrade is explicit and elevated map and footprint data validate transactionally', t => {
  const root = project(t);
  const beforeIndex = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const beforeScene = fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json'));
  const plan = planUpgrade(root);
  assert.equal(plan.index.schemaVersion, 5);
  assert.deepEqual(plan.writes, []);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), beforeIndex);
  assert.throws(() => applyOperation(root, plan), /schema change requires upgrade/);
  assert.throws(() => applyOperation(root, { ...plan, expectedRevision: '0'.repeat(64) }, { upgrade: true }), /Project index changed/);
  applyOperation(root, plan, { upgrade: true });
  assert.deepEqual(fs.readFileSync(path.join(root, 'src/content/scenes/starter.scene.json')), beforeScene);
  assert.equal(validate(root).index.schemaVersion, 5);
  const map = { ...sampleMap(), schemaVersion: 2, elevationStepPixels: 16, elevationSteps: [0, 1, 1, 0, 0, 0],
    cliffFaceFrames: { west: 'legacy-cliff' }, layers: sampleMap().layers.map(layer => ({ ...layer, pass: 'ground' })) };
  const mapPath = 'src/content/maps/courtyard.map.json';
  const mapIndex = structuredClone(validate(root).index);
  mapIndex.resources.push({ kind: 'map', id: 'courtyard', format: 'maverick-map-v2', data: mapPath });
  mapIndex.resources.find(item => item.kind === 'scene').mapId = 'courtyard';
  const bundle = { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [mapPath]: null }, index: mapIndex,
    writes: [{ path: mapPath, contentBase64: Buffer.from(JSON.stringify(map)).toString('base64') }], deletes: [] };
  const invalid = structuredClone(bundle);
  invalid.writes[0].contentBase64 = Buffer.from(JSON.stringify({ ...map, elevationSteps: [0, -1] })).toString('base64');
  assert.throws(() => applyOperation(root, invalid), /invalid elevation steps/);
  assert.equal(fs.existsSync(path.join(root, mapPath)), false);
  applyOperation(root, bundle);
  assert.match(validate(root).generated, /getManagedMapData/);
  const objectPath = 'src/content/objects/marker.object.json';
  const objectIndex = structuredClone(validate(root).index);
  const marker = objectIndex.resources.find(item => item.kind === 'object' && item.id === 'marker');
  marker.format = 'maverick-object-v1'; marker.data = objectPath;
  const definition = { schemaVersion: 1, id: 'marker', visualHeight: 48, footprint: [
    { dx: 0, dy: 0, solid: true, interaction: false },
    { dx: 1, dy: 0, solid: false, interaction: true },
    { dx: 0, dy: 1, solid: true, interaction: false },
  ] };
  const objectBundle = { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [objectPath]: null }, index: objectIndex,
    writes: [{ path: objectPath, contentBase64: Buffer.from(JSON.stringify(definition)).toString('base64') }], deletes: [] };
  const duplicate = structuredClone(objectBundle);
  duplicate.writes[0].contentBase64 = Buffer.from(JSON.stringify({ ...definition, footprint: [...definition.footprint, definition.footprint[0]] })).toString('base64');
  assert.throws(() => applyOperation(root, duplicate), /duplicate footprint cell/);
  assert.equal(fs.existsSync(path.join(root, objectPath)), false);
  applyOperation(root, objectBundle);
  assert.equal(validate(root).index.resources.find(item => item.kind === 'object').format, 'maverick-object-v1');
  const scenePath = 'src/content/scenes/starter.scene.json';
  const sceneBefore = fs.readFileSync(path.join(root, scenePath));
  const scene = JSON.parse(sceneBefore);
  scene.version = 2;
  scene.elements[0].gridPlacement = { col: 1, row: 0, quarterTurns: 0 };
  const sceneBundle = { schemaVersion: 2, expectedRevision: revision(root),
    expectedFiles: { [scenePath]: crypto.createHash('sha256').update(sceneBefore).digest('hex') },
    index: validate(root).index,
    writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(scene)).toString('base64') }], deletes: [] };
  const outside = structuredClone(sceneBundle);
  outside.writes[0].contentBase64 = Buffer.from(JSON.stringify({ ...scene, elements: [{ ...scene.elements[0], gridPlacement: { col: 2, row: 1, quarterTurns: 0 } }] })).toString('base64');
  assert.throws(() => applyOperation(root, outside), /extends outside map/);
  assert.deepEqual(fs.readFileSync(path.join(root, scenePath)), sceneBefore);
  applyOperation(root, sceneBundle);
  const generated = validate(root).generated;
  assert.ok(generated.indexOf('scene.setMap(new ManagedTileMap') < generated.indexOf('SceneSerializer.populate'));
  assert.match(generated, /scene.registerObjectDefinition/);
});

test('v6 behavior resources upgrade explicitly, validate before write and attach by stable scene ID', t => {
  const root = project(t);
  applyOperation(root, planUpgrade(root), { upgrade: true });
  const preview = planUpgrade(root);
  assert.equal(preview.index.schemaVersion, 6);
  assert.deepEqual(preview.writes, []);
  assert.throws(() => applyOperation(root, preview), /schema change requires upgrade:project/);
  applyOperation(root, preview, { upgrade: true });
  const data = 'src/content/behaviors/score.behavior.json';
  const behavior = { schemaVersion: 1, id: 'score',
    variables: [{ id: 'score', type: 'number', initial: 0, scope: 'save' }],
    requiredExtensions: [{ id: 'show-score', parameters: { label: 'string' } }],
    rules: [{ id: 'collect', event: { kind: 'signal', id: 'coin' }, conditions: [], actions: [
      { kind: 'add', variable: 'score', value: 1 },
      { kind: 'extension', id: 'show-score', args: { label: 'Score' } },
    ] }],
  };
  const makeBundle = program => {
    const index = structuredClone(validate(root).index);
    index.resources.push({ kind: 'behavior', id: 'score', data, format: 'maverick-behavior-v1' });
    index.resources.find(item => item.kind === 'scene').behaviorIds = ['score'];
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [data]: null }, index,
      writes: [{ path: data, contentBase64: Buffer.from(JSON.stringify(program)).toString('base64') }], deletes: [] };
  };
  const invalid = structuredClone(behavior);
  invalid.rules[0].actions[1].args.label = 7;
  assert.throws(() => applyOperation(root, makeBundle(invalid)), /invalid extension argument/);
  assert.equal(fs.existsSync(path.join(root, data)), false);
  applyOperation(root, makeBundle(behavior));
  const checked = validate(root);
  assert.equal(checked.index.schemaVersion, 6);
  assert.match(checked.generated, /new VisualBehaviorRunner\(behaviorData0/);
  assert.match(checked.generated, /visualExtensions: Record<string, VisualExtension>/);
  const broken = structuredClone(checked.index);
  broken.resources.find(item => item.kind === 'scene').behaviorIds = ['missing'];
  assert.throws(() => applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {}, index: broken, writes: [], deletes: [] }), /unknown behavior missing/);
  assert.equal(validate(root).index.resources.find(item => item.kind === 'scene').behaviorIds[0], 'score');
});

test('v6 visual object has a checked data-only factory and can be placed in a scene', t => {
  const root = project(t);
  applyOperation(root, planUpgrade(root), { upgrade: true });
  const visualPath = 'src/content/objects/visual-hero.object.json';
  const object = { schemaVersion: 1, id: 'visual-hero', visualHeight: 0,
    footprint: [{ dx: 0, dy: 0, solid: true, interaction: false }] };
  const beforeUpgrade = structuredClone(validate(root).index);
  beforeUpgrade.resources.push({ kind: 'object', id: object.id, format: 'maverick-object-v1', data: visualPath, visualFactory: true });
  const bundle = index => ({ schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [visualPath]: null }, index,
    writes: [{ path: visualPath, contentBase64: Buffer.from(JSON.stringify(object)).toString('base64') }], deletes: [] });
  assert.throws(() => applyOperation(root, bundle(beforeUpgrade)), /visual objects require v6|requires v6 managed data/);
  assert.equal(fs.existsSync(path.join(root, visualPath)), false);
  applyOperation(root, planUpgrade(root), { upgrade: true });
  const index = structuredClone(validate(root).index);
  index.resources.push({ kind: 'object', id: object.id, format: 'maverick-object-v1', data: visualPath, visualFactory: true });
  applyOperation(root, bundle(index));
  const checked = validate(root);
  assert.match(checked.generated, /import \{ ManagedVisualElement \} from '@morvillestudios\/maverick'/);
  assert.match(checked.generated, /prefabs.register\("visual-hero", \(logger, config, state\) => new ManagedVisualElement/);
  const scenePath = 'src/content/scenes/starter.scene.json';
  const sceneBytes = fs.readFileSync(path.join(root, scenePath));
  const scene = JSON.parse(sceneBytes);
  scene.elements.push({ name: 'hero', type: object.id, pos: { x: 24, y: 48 },
    size: { width: 32, height: 32, scale: 1 }, zIndex: 1, state: {} });
  applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root),
    expectedFiles: { [scenePath]: crypto.createHash('sha256').update(sceneBytes).digest('hex') }, index: checked.index,
    writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(scene)).toString('base64') }], deletes: [] });
  assert.equal(validate(root).index.resources.find(item => item.id === 'visual-hero').script, undefined);
  const spriteBefore = fs.readFileSync(path.join(root, scenePath));
  const missingSpriteScene = JSON.parse(spriteBefore);
  missingSpriteScene.elements.find(item => item.name === 'hero').sprite = 'missing/idle';
  assert.throws(() => applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root),
    expectedFiles: { [scenePath]: crypto.createHash('sha256').update(spriteBefore).digest('hex') }, index: validate(root).index,
    writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(missingSpriteScene)).toString('base64') }], deletes: [] }), /unknown managed sprite frame/);
  assert.deepEqual(fs.readFileSync(path.join(root, scenePath)), spriteBefore);
  applyOperation(root, managedSoundBundle(root, { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 0.8, loop: false,
    bus: 'effects', spatial: { source: { x: 24, y: 48 }, maxDistance: 500, panRange: 250 } }));
  const behaviorPath = 'src/content/behaviors/walk.behavior.json';
  const behavior = { schemaVersion: 1, id: 'walk', variables: [], requiredExtensions: [],
    timelines: [{ id: 'dash', duration: 1, loop: false,
      tracks: [{ object: 'hero', property: 'x', keyframes: [{ time: 0, value: 24 }, { time: 1, value: 120 }] }],
      cues: [{ time: 0.5, signal: 'idle' }] }], rules: [
    { id: 'step', event: { kind: 'input', action: 'right', phase: 'pressed' }, conditions: [], actions: [
      { kind: 'move-object', object: 'hero', vx: 120, vy: 0 },
    ] },
    { id: 'jump', event: { kind: 'input', action: 'jump', phase: 'just-pressed' }, conditions: [], actions: [
      { kind: 'play-sound', sound: 'jump' }, { kind: 'switch-scene', scene: 'starter' },
    ] },
    { id: 'dash', event: { kind: 'signal', id: 'dash' }, conditions: [], actions: [{ kind: 'play-timeline', timeline: 'dash' }] },
  ] };
  const behaviorIndex = structuredClone(validate(root).index);
  behaviorIndex.resources.push({ kind: 'behavior', id: 'walk', format: 'maverick-behavior-v1', data: behaviorPath });
  behaviorIndex.resources.find(item => item.kind === 'scene').behaviorIds = ['walk'];
  const behaviorBundle = data => ({ schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [behaviorPath]: null }, index: behaviorIndex,
    writes: [{ path: behaviorPath, contentBase64: Buffer.from(JSON.stringify(data)).toString('base64') }], deletes: [] });
  for (const [change, expected] of [
    [data => { data.rules[0].actions[0].object = 'missing'; }, /unknown object instance missing/],
    [data => { data.rules[1].actions[0].sound = 'missing'; }, /unknown managed sound missing/],
    [data => { data.rules[1].actions[1].scene = 'missing'; }, /unknown destination scene missing/],
    [data => { data.timelines[0].tracks[0].object = 'missing'; }, /unknown object instance missing/],
    [data => { data.rules[2].actions[0].timeline = 'missing'; }, /unknown or invalid timeline missing/],
  ]) {
    const invalidBehavior = structuredClone(behavior); change(invalidBehavior);
    assert.throws(() => applyOperation(root, behaviorBundle(invalidBehavior)), expected);
    assert.equal(fs.existsSync(path.join(root, behaviorPath)), false);
  }
  applyOperation(root, behaviorBundle(behavior));
  assert.match(validate(root).generated, /createVisualSceneHost\(game, scene/);
  assert.match(validate(root).generated, /playSpatial\(id, cue.spatial.source/);
  assert.match(validate(root).generated, /crossfadeMusic\(id, cue.crossfadeSeconds/);
  assert.match(validate(root).generated, /game\.Sounds\.preload\(id\)\.then/);
  const invalid = structuredClone(validate(root).index);
  invalid.resources.find(item => item.id === 'visual-hero').script = 'src/content/objects/Hero.ts';
  assert.throws(() => applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {}, index: invalid, writes: [], deletes: [] }), /visual objects require v6 managed data/);
});

test('v6 data-only scene accepts a checked visual UI layout and generates owned menu registration', t => {
  const root = project(t);
  while (validate(root).index.schemaVersion < 6) applyOperation(root, planUpgrade(root), { upgrade: true });
  applyOperation(root, managedUiBundle(root, { schemaVersion: 1, id: 'title-ui', nodes: [
    { id: 'start', type: 'button', text: 'Start', command: 'start', bounds: { x: 20, y: 20, width: 100, height: 30 } },
  ] }));
  const scenePath = 'src/content/scenes/title.scene.json';
  const behaviorPath = 'src/content/behaviors/title-rules.behavior.json';
  const withTitle = structuredClone(validate(root).index);
  withTitle.resources.push({ kind: 'scene', id: 'title', data: scenePath, behaviorIds: ['title-rules'] });
  withTitle.resources.push({ kind: 'behavior', id: 'title-rules', format: 'maverick-behavior-v1', data: behaviorPath });
  applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [scenePath]: null, [behaviorPath]: null }, index: withTitle,
    writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify({ version: 2, id: 'title', elements: [] })).toString('base64') },
      { path: behaviorPath, contentBase64: Buffer.from(JSON.stringify({ schemaVersion: 1, id: 'title-rules', variables: [], requiredExtensions: [], rules: [
        { id: 'start-game', event: { kind: 'signal', id: 'start' }, conditions: [], actions: [{ kind: 'switch-scene', scene: 'starter' }] },
      ] })).toString('base64') }], deletes: [] });
  const original = fs.readFileSync(path.join(root, scenePath));
  const index = validate(root).index;
  const bundle = layoutId => { const scene = JSON.parse(original); scene.metadata = { visualUiLayoutId: layoutId };
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [scenePath]: crypto.createHash('sha256').update(original).digest('hex') }, index,
      writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(scene)).toString('base64') }], deletes: [] }; };
  assert.throws(() => applyOperation(root, bundle('missing')), /unknown or unsupported visual UI layout/);
  assert.deepEqual(fs.readFileSync(path.join(root, scenePath)), original);
  const wrongCommand = fs.readFileSync(path.join(root, 'src/content/ui/title-ui.ui.json'));
  const badUi = JSON.parse(wrongCommand); badUi.nodes[0].command = 'missing';
  assert.throws(() => applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {
    ['src/content/ui/title-ui.ui.json']: crypto.createHash('sha256').update(wrongCommand).digest('hex'),
    [scenePath]: crypto.createHash('sha256').update(original).digest('hex') }, index,
    writes: [{ path: 'src/content/ui/title-ui.ui.json', contentBase64: Buffer.from(JSON.stringify(badUi)).toString('base64') },
      { path: scenePath, contentBase64: Buffer.from(JSON.stringify({ ...JSON.parse(original), metadata: { visualUiLayoutId: 'title-ui' } })).toString('base64') }], deletes: [] }), /UI command missing has no visual signal rule/);
  assert.deepEqual(fs.readFileSync(path.join(root, scenePath)), original);
  applyOperation(root, bundle('title-ui'));
  assert.match(validate(root).generated, /new ManagedVisualScene\(game\.Logger/);
});

test('v3 map resource attaches to scene and invalid maps leave the project unchanged', t => {
  const root = projectV3(t);
  const original = fs.readFileSync(path.join(root, 'maverick.project.json'));
  assert.equal(JSON.parse(original).schemaVersion, 3);
  const map = sampleMap();
  const bundle = mapBundle(root, map);
  const upgraded = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const generatedBefore = fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'));
  const invalid = [
    [data => { data.layers[0].data.pop(); }, /invalid or duplicate layer/],
    [data => { data.layers[1].data[0] = 'missing'; }, /unknown tile/],
    [data => { data.palette[1].id = 'grass'; }, /duplicate palette/],
    [data => { data.origin.x = Number.NaN; }, /invalid map geometry/],
    [data => { data.tileHeight = 30; }, /2:1/],
  ];
  for (const [change, expected] of invalid) {
    const data = structuredClone(map); change(data);
    const candidate = { ...bundle, writes: [{ ...bundle.writes[0], contentBase64: Buffer.from(JSON.stringify(data)).toString('base64') }] };
    assert.throws(() => applyOperation(root, candidate), expected);
    assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), upgraded);
    assert.deepEqual(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts')), generatedBefore);
    assert.equal(fs.existsSync(path.join(root, bundle.writes[0].path)), false);
  }
  applyOperation(root, bundle);
  const checked = validate(root);
  assert.equal(checked.index.resources.find(item => item.id === 'starter').mapId, 'courtyard');
  assert.match(checked.generated, /scene\.setMap\(new ManagedTileMap/);
  assert.match(checked.generated, /getManagedMapData/);
  assert.throws(() => applyOperation(root, bundle), /Project index changed/);
  const deletion = { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [bundle.writes[0].path]: require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root, bundle.writes[0].path))).digest('hex') },
    index: { ...checked.index, resources: checked.index.resources.filter(item => item.kind !== 'map') }, writes: [], deletes: [bundle.writes[0].path] };
  assert.throws(() => applyOperation(root, deletion), /unknown mapId/);
  assert.equal(fs.existsSync(path.join(root, bundle.writes[0].path)), true);
});

test('indexed v2 to v3 upgrade previews, preserves resource IDs, and checks revision', t => {
  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const v2 = validate(root).index;
  v2.schemaVersion = 2;
  fs.writeFileSync(indexPath, JSON.stringify(v2, null, 2) + '\n');
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(v2));
  validate(root);
  const before = fs.readFileSync(indexPath);
  const plan = planUpgrade(root);
  assert.deepEqual(fs.readFileSync(indexPath), before);
  assert.equal(plan.index.schemaVersion, 3);
  assert.deepEqual(plan.index.resources, v2.resources);
  assert.deepEqual(plan.writes, []);
  assert.throws(() => applyOperation(root, { ...plan, expectedRevision: '0'.repeat(64) }, { upgrade: true }), /Project index changed/);
  applyOperation(root, plan, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 3);
  assert.equal(validate(root).index.startupSceneId, v2.startupSceneId);
});

test('v2 to v3 upgrade supplies URL asset types to an older project without Vite declarations', t => {
  const root = project(t);
  fs.rmSync(path.join(root, 'src/vite-env.d.ts'));
  const v2 = validate(root).index;
  v2.schemaVersion = 2;
  fs.writeFileSync(path.join(root, 'maverick.project.json'), JSON.stringify(v2, null, 2) + '\n');
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(v2));
  const plan = planUpgrade(root);
  assert.deepEqual(plan.expectedFiles, { 'src/maverick-assets.d.ts': null });
  assert.match(Buffer.from(plan.writes[0].contentBase64, 'base64').toString(), /declare module '\*\?url'/);
  applyOperation(root, plan, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 3);
  assert.match(fs.readFileSync(path.join(root, 'src/maverick-assets.d.ts'), 'utf8'), /const url: string/);
});

test('orthogonal two-layer map preserves ordered cells and origin after transactional reopen', t => {
  const root = project(t);
  const map = sampleMap();
  map.orientation = 'orthogonal';
  map.tileHeight = 64;
  map.origin = { x: -32, y: 96 };
  applyOperation(root, mapBundle(root, map));
  const checked = validate(root);
  const saved = JSON.parse(fs.readFileSync(path.join(root, 'src/content/maps/courtyard.map.json'), 'utf8'));
  assert.equal(checked.index.resources.find(item => item.id === 'starter').mapId, 'courtyard');
  assert.deepEqual(saved, map);
  assert.deepEqual(saved.layers.map(layer => layer.id), ['ground', 'walls']);
});

test('managed PNG frames and clip register transactionally and retain stable frame IDs', t => {
  const root = project(t);
  const { sheet, clip } = sampleManagedMedia();
  const bundle = managedMediaBundle(root, sheet, clip);
  applyOperation(root, bundle);
  const generated = validate(root).generated;
  assert.match(generated, /getManagedSheet/);
  assert.match(generated, /getManagedClip/);
  assert.match(generated, /new URL/);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(root, bundle.writes[0].path))).frames.map(frame => frame.id), ['idle', 'attack']);
  assert.deepEqual(fs.readFileSync(path.join(root, bundle.writes[1].path)), makePng());
  assert.throws(() => applyOperation(root, bundle), /Project index changed/);
});

test('managed media rejects invalid metadata and binary without mutating project files', t => {
  const cases = [
    [data => { data.sheet.image.width = 100; }, /image dimensions/],
    [data => { data.sheet.frames[1].rect.x = 80; }, /crop rectangle/],
    [data => { data.sheet.frames[1].id = 'idle'; }, /duplicate frame ID/],
    [data => { data.sheet.frames[0].regions[1].id = 'body'; }, /duplicate region/],
    [data => { data.clip.frames[1] = 'missing'; }, /missing frame/],
  ];
  for (const [change, error] of cases) {
    const root = project(t);
    const data = sampleManagedMedia();
    change(data);
    const before = fs.readFileSync(path.join(root, 'maverick.project.json'));
    const generatedBefore = fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'));
    const bundle = managedMediaBundle(root, data.sheet, data.clip);
    assert.throws(() => applyOperation(root, bundle), error);
    assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), before);
    assert.deepEqual(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts')), generatedBefore);
    assert.equal(fs.existsSync(path.join(root, bundle.writes[1].path)), false);
  }
  const root = project(t);
  const { sheet, clip } = sampleManagedMedia();
  const bundle = managedMediaBundle(root, sheet, clip, Buffer.from('not a PNG'));
  assert.throws(() => applyOperation(root, bundle), /invalid PNG header/);
  assert.equal(fs.existsSync(path.join(root, bundle.writes[1].path)), false);
});

function project(t) {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-project-'));
  t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
  const root = path.join(temporary, 'sample-game');
  execFileSync(process.execPath, [path.join(__dirname, '../bin/create-maverick.js'), root]);
  return root;
}

function projectV3(t) {
  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.schemaVersion = 3;
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(index));
  validate(root);
  return root;
}

test('starter accepts explicit project ID and logical viewport without changing generated registrations', t => {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-settings-'));
  t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
  const root = path.join(temporary, 'custom-game');
  const command = path.join(__dirname, '../bin/create-maverick.js');
  execFileSync(process.execPath, [command, root, '--project-id', 'my-adventure', '--width', '960', '--height', '540']);
  const checked = validate(root);
  assert.equal(checked.index.projectId, 'my-adventure');
  assert.match(fs.readFileSync(path.join(root, 'src/game/MyGame.ts'), 'utf8'), /width: 960, height: 540/);
  assert.equal(fs.existsSync(path.join(root, 'tools/editor')), false);
  const invalid = path.join(temporary, 'invalid');
  assert.throws(() => execFileSync(process.execPath, [command, invalid, '--width', '32'], { stdio: 'pipe' }), { status: 1 });
  assert.equal(fs.existsSync(invalid), false);
});

test('generated starter has one indexed source tree and rejects stale registrations', t => {
  const root = project(t);
  const { index } = validate(root);
  assert.equal(index.schemaVersion, 4);
  assert.equal(index.startupSceneId, 'starter');
  assert.equal(fs.existsSync(path.join(root, 'tools/editor')), false);
  assert.equal(fs.existsSync(path.join(root, 'tests/unit/startup.test.mjs')), true);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.match(pkg.scripts.test, /node --test/);
  assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['@morvillestudios/maverick', 'typescript', 'vite']);
  assert.ok(fs.existsSync(path.join(root, 'src/content/spritesheets/marker.png')));
  assert.equal(fs.existsSync(path.join(root, 'public/assets')), false);
  const generated = path.join(root, 'src/generated/registerProject.ts');
  fs.appendFileSync(generated, '// stale\n');
  assert.throws(() => validate(root), /stale/);
});

test('indexed v1 upgrade previews without writes and updates known startup code atomically', t => {
  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.schemaVersion = 1;
  delete index.startupSceneId;
  index.resources = index.resources.filter(item => item.kind !== 'object');
  delete index.resources.find(item => item.kind === 'scene').data;
  fs.unlinkSync(path.join(root, 'src/content/scenes/starter.scene.json'));
  fs.unlinkSync(path.join(root, 'src/content/objects/Marker.ts'));
  fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
  const gamePath = path.join(root, 'src/game/MyGame.ts');
  fs.writeFileSync(gamePath, fs.readFileSync(gamePath, 'utf8')
    // Reconstruct the v1 starter exactly. New templates clear before drawing.
    .replace(/  override onDraw\([^]*?\r?\n  }\r?\n\r?\n/, '')
    .replace('getStartupSceneId, registerProject', 'registerProject')
    .replace('getStartupSceneId()', "'starter'"));
  fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(index));
  validate(root);
  const before = fs.readFileSync(indexPath);
  const plan = planUpgrade(root);
  assert.deepEqual(fs.readFileSync(indexPath), before);
  assert.equal(plan.index.schemaVersion, 2);
  assert.equal(plan.index.startupSceneId, 'starter');
  assert.throws(() => applyOperation(root, { ...plan, expectedRevision: '0'.repeat(64) }, { upgrade: true }), /Project index changed/);
  applyOperation(root, plan, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 2);
  assert.match(fs.readFileSync(gamePath, 'utf8'), /switchTo\(getStartupSceneId\(\), this\)/);
  const second = planUpgrade(root);
  assert.equal(second.index.schemaVersion, 3);
  assert.deepEqual(second.writes, []);
  applyOperation(root, second, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 3);
  const third = planUpgrade(root);
  assert.equal(third.index.schemaVersion, 4);
  applyOperation(root, third, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 4);
  const fourth = planUpgrade(root);
  assert.equal(fourth.index.schemaVersion, 5);
  applyOperation(root, fourth, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 5);
  const fifth = planUpgrade(root);
  assert.equal(fifth.index.schemaVersion, 6);
  applyOperation(root, fifth, { upgrade: true });
  assert.equal(validate(root).index.schemaVersion, 6);
  assert.throws(() => planUpgrade(root), /schema v1 through v5/);
});

test('v1 upgrade preserves code-owned startup files for existing game pilots', t => {
  for (const mode of ['custom', 'absent']) {
    const root = project(t);
    const indexPath = path.join(root, 'maverick.project.json');
    const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
    index.schemaVersion = 1;
    delete index.startupSceneId;
    delete index.resources.find(item => item.kind === 'scene').data;
    fs.unlinkSync(path.join(root, 'src/content/scenes/starter.scene.json'));
    fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
    fs.writeFileSync(path.join(root, 'src/generated/registerProject.ts'), renderGenerated(index));
    const gamePath = path.join(root, 'src/game/MyGame.ts');
    if (mode === 'custom') fs.writeFileSync(gamePath, 'export const ownedStartup = "starter";\n');
    else fs.unlinkSync(gamePath);
    const before = mode === 'custom' ? fs.readFileSync(gamePath) : null;
    const plan = planUpgrade(root, 'starter');
    assert.deepEqual(plan.writes, []);
    assert.deepEqual(plan.expectedFiles, {});
    assert.equal(plan.index.resources.find(item => item.kind === 'object').factory, false);
    applyOperation(root, plan, { upgrade: true });
    assert.equal(validate(root).index.schemaVersion, 2);
    assert.doesNotMatch(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'), 'utf8'), /as Object0/);
    if (mode === 'custom') assert.deepEqual(fs.readFileSync(gamePath), before);
    else assert.equal(fs.existsSync(gamePath), false);
  }
});

test('checker rejects duplicate IDs and missing indexed files', t => {
  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.resources.push({ ...index.resources[0], id: 'Starter' });
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /invalid id/);
  index.resources.at(-1).id = 'starter';
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /Duplicate resource ID/);
  index.resources.pop();
  index.resources.find(item => item.kind === 'spritesheet').asset = 'src/content/spritesheets/missing.png';
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /missing file/);
});

test('invalid scene references and transforms reject operation without changing project files', t => {
  const root = project(t);
  const scenePath = 'src/content/scenes/starter.scene.json';
  const full = path.join(root, scenePath);
  const before = fs.readFileSync(full);
  const index = validate(root).index;
  const base = JSON.parse(before);
  const actor = { name: 'actor', type: 'marker', pos: { x: 1, y: 2 }, size: { width: 10, height: 10, scale: 1 }, zIndex: 0 };
  const cases = [
    [{ ...actor, type: 'unknown' }, /unknown object type/],
    [[actor, actor], /duplicate element/],
    [{ ...actor, parent: 'missing' }, /missing parent/],
    [{ ...actor, pos: { x: 'bad', y: 2 } }, /invalid transform/],
  ];
  for (const [payload, pattern] of cases) {
    const scene = { ...base, elements: Array.isArray(payload) ? payload : [payload] };
    const bundle = { schemaVersion: 2, expectedRevision: revision(root),
      expectedFiles: { [scenePath]: require('node:crypto').createHash('sha256').update(before).digest('hex') },
      index, writes: [{ path: scenePath, contentBase64: Buffer.from(JSON.stringify(scene)).toString('base64') }], deletes: [] };
    assert.throws(() => applyOperation(root, bundle), pattern);
    assert.deepEqual(fs.readFileSync(full), before);
    assert.equal(validate(root).index.startupSceneId, 'starter');
  }
});

test('operation applies indexed files and detects stale revisions', t => {
  const root = project(t);
  const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
  index.resources.push({ kind: 'animation', id: 'pulse', data: 'src/content/animations/pulse.json' });
  const bundle = {
    schemaVersion: 1,
    expectedRevision: revision(root),
    index,
    writes: [{ path: 'src/content/animations/pulse.json', contentBase64: Buffer.from('{"frames":[0,1]}\n').toString('base64') }],
    deletes: [],
  };
  applyOperation(root, bundle);
  validate(root);
  assert.throws(() => applyOperation(root, bundle), /Project index changed/);
});

test('recovery restores an interrupted write before new operations', t => {
  const root = project(t);
  const relative = 'src/content/spritesheets/marker.json';
  const target = path.join(root, relative);
  const before = fs.readFileSync(target);
  const indexBefore = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const journal = path.join(root, '.maverick-transaction');
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'backup-0'), before);
  fs.writeFileSync(path.join(journal, 'backup-1'), indexBefore);
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({ paths: [relative, 'maverick.project.json'], existed: [true, true] }));
  fs.writeFileSync(target, 'partial');
  assert.equal(recover(root), true);
  assert.deepEqual(fs.readFileSync(target), before);
  validate(root);
});

test('legacy migration previews without writes, then moves assets into the indexed tree', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-legacy-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'assets/sprites'), { recursive: true });
  fs.writeFileSync(path.join(root, 'assets/sprites/marker.png'), Buffer.from([1, 2, 3]));
  const plan = {
    schemaVersion: 1, expectedRevision: null,
    index: { schemaVersion: 1, projectId: 'legacy-game', resources: [
      { kind: 'spritesheet', id: 'marker', asset: 'src/content/spritesheets/marker.png', data: 'src/content/spritesheets/marker.json' },
    ] },
    moves: [{ from: 'assets/sprites/marker.png', to: 'src/content/spritesheets/marker.png' }],
    writes: [{ path: 'src/content/spritesheets/marker.json', contentBase64: Buffer.from('{"image":"marker.png"}\n').toString('base64') }],
    deletes: [],
  };
  const planPath = path.join(root, 'migration-plan.json');
  fs.writeFileSync(planPath, JSON.stringify(plan));
  const cli = path.join(__dirname, '../lib/project.cjs');
  execFileSync(process.execPath, [cli, 'migrate', 'preview', planPath], { cwd: root });
  assert.equal(fs.existsSync(path.join(root, 'maverick.project.json')), false);
  execFileSync(process.execPath, [cli, 'migrate', 'apply', planPath], { cwd: root });
  assert.equal(fs.existsSync(path.join(root, 'assets/sprites/marker.png')), false);
  assert.deepEqual(fs.readFileSync(path.join(root, 'src/content/spritesheets/marker.png')), Buffer.from([1, 2, 3]));
  validate(root);
});


function makeDirSymlink(t, target, linkPath) {
  try {
    fs.symlinkSync(target, linkPath, process.platform === 'win32' ? 'junction' : 'dir');
  } catch (error) {
    if (error.code !== 'EPERM') throw error;
    // Windows sandbox / non-Developer-Mode blocks symlink creation; simulate lstatSync returning a symlink.
    fs.mkdirSync(linkPath, { recursive: true });
    const origLstat = fs.lstatSync.bind(fs);
    const resolvedLink = path.resolve(linkPath);
    t.mock.method(fs, 'lstatSync', (p, opts) => {
      if (path.resolve(p) === resolvedLink) {
        return { isSymbolicLink: () => true };
      }
      return origLstat(p, opts);
    });
  }
}

function loadRegisterProject(tsSource, modules) {
  const transpiled = ts.transpileModule(tsSource, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, strict: true },
  });
  const mod = { exports: {} };
  const context = {
    module: mod,
    exports: mod.exports,
    require(specifier) {
      if (specifier in modules) return modules[specifier];
      throw new Error(`Unexpected require: ${specifier}`);
    },
  };
  vm.runInNewContext(transpiled.outputText, context);
  mod.exports.registerProject.generatedExports = mod.exports;
  return mod.exports.registerProject;
}

test('generated managed media is idempotent, checks conflicts, and rolls back synchronous failure', () => {
  class Scene { constructor(_logger, config) { this.Id = config.id; } }
  class PrefabRegistry { register() {} }
  const SceneSerializer = { populate() {} };
  const { sheet, clip } = sampleManagedMedia();
  const index = { schemaVersion: 2, projectId: 'sample', startupSceneId: 'starter', resources: [
    { kind: 'scene', id: 'starter', data: 'src/content/scenes/starter.scene.json' },
    { kind: 'spritesheet', id: 'fighter', format: 'maverick-frames-v1', data: 'src/content/spritesheets/fighter.frames.json', asset: 'src/content/spritesheets/fighter.png' },
    { kind: 'animation', id: 'fighter-attack', format: 'maverick-clip-v1', data: 'src/content/animations/fighter-attack.json' },
  ] };
  const generated = renderGenerated(index).replace(/new URL\([^)]+import\.meta\.url\)\.href/g, '"fixture.png"');
  const registerProject = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, PrefabRegistry, SceneSerializer },
    '../content/scenes/starter.scene.json': { default: { version: 1, id: 'starter', elements: [] } },
    '../content/spritesheets/fighter.frames.json': { default: sheet },
    '../content/animations/fighter-attack.json': { default: clip },
  });
  assert.deepEqual(Array.from(registerProject.generatedExports.getManagedClip('fighter-attack').frames), ['fighter/idle', 'fighter/attack']);
  assert.equal(registerProject.generatedExports.getManagedSheet('fighter').frames.length, 2);
  function makeGame(failAdd = false) {
    const scenes = new Map();
    const sources = Object.create(null), sprites = Object.create(null);
    const counts = { source: 0, sprite: 0 };
    return { Logger: {}, counts, Scenes: { has: id => scenes.has(id), get: id => scenes.get(id), add: scene => { if (failAdd) throw new Error('scene add failed'); scenes.set(scene.Id, scene); }, remove: id => scenes.delete(id) },
      Sprites: { sources, sprites, hasSource: id => Boolean(sources[id]), hasSprite: id => Boolean(sprites[id]),
        addSource: id => { sources[id] = { id }; counts.source++; }, addSprite: (id, source, config) => { sprites[id] = { ...config, source }; counts.sprite++; },
        removeSprite: id => { delete sprites[id]; }, unload: id => { delete sources[id]; } } };
  }
  const game = makeGame();
  registerProject(game); registerProject(game);
  assert.deepEqual(game.counts, { source: 1, sprite: 2 });
  const conflict = makeGame();
  conflict.Sprites.sprites['fighter/attack'] = { source: 'user' };
  assert.throws(() => registerProject(conflict), /Conflicting sprite frame/);
  assert.equal(Object.keys(conflict.Sprites.sources).length, 0);
  const failure = makeGame(true);
  assert.throws(() => registerProject(failure), /scene add failed/);
  assert.equal(Object.keys(failure.Sprites.sources).length, 0);
  assert.equal(Object.keys(failure.Sprites.sprites).length, 0);
});

test('checker validates export identifier and escapes generated module paths', t => {
  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));

  for (const badExport of ['Bad; console.log(1)', '123', 'class', 'default', '']) {
    index.resources[0].export = badExport;
    fs.writeFileSync(indexPath, JSON.stringify(index));
    assert.throws(() => validate(root), /invalid export identifier/);
  }

  const generated = renderGenerated({
    schemaVersion: 1,
    projectId: 'sample-game',
    resources: [
      { kind: 'scene', id: 'quoted', script: "src/content/scenes/My'Scene.ts", export: 'MyScene' },
    ],
  });
  assert.match(generated, /from "\.\.\/content\/scenes\/My'Scene"/);
});

test('checker and operations reject symlinked parent directories', t => {
  const root = project(t);
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-outside-'));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  fs.writeFileSync(path.join(outside, 'EvilScene.ts'), 'export class EvilScene {}\n');

  const linkDir = path.join(root, 'src/content/scenes/linked');
  makeDirSymlink(t, outside, linkDir);

  assert.throws(() => validate(root), /Symlink not allowed|symlink not allowed|Unindexed/);

  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.resources.push({
    kind: 'scene',
    id: 'evil',
    script: 'src/content/scenes/linked/EvilScene.ts',
    export: 'EvilScene',
  });
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /symlink not allowed/);

  // Also test applyOperation rejecting a symlinked parent directory on writes
  fs.rmSync(linkDir, { recursive: true, force: true });
  const freshRoot = project(t);
  const rev = revision(freshRoot);
  makeDirSymlink(t, outside, path.join(freshRoot, 'src/content/animations/linked'));
  const freshIndex = JSON.parse(fs.readFileSync(path.join(freshRoot, 'maverick.project.json'), 'utf8'));
  freshIndex.resources.push({ kind: 'animation', id: 'linked-anim', data: 'src/content/animations/linked/anim.json' });
  assert.throws(() => applyOperation(freshRoot, {
    schemaVersion: 1,
    expectedRevision: rev,
    index: freshIndex,
    writes: [{ path: 'src/content/animations/linked/anim.json', contentBase64: Buffer.from('{}').toString('base64') }],
    deletes: [],
  }), /Symlink not allowed|symlink not allowed/);
});

test('checker rejects legacy authoring roots including src/scene and unknown schemaVersion', t => {
  for (const legacyFile of ['src/scene/Old.ts', 'src/scenes/Old.ts', 'src/objects/Old.ts', 'assets/old.png', 'public/assets/old.png', 'content/old.json']) {
    const root = project(t);
    const full = path.join(root, legacyFile);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, 'legacy\n');
    assert.throws(() => validate(root), /Legacy authoring root remains/);
  }

  const root = project(t);
  const indexPath = path.join(root, 'maverick.project.json');
  const index = JSON.parse(fs.readFileSync(indexPath, 'utf8'));
  index.schemaVersion = 7;
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /Unsupported project schema 7/);
});

test('generated registerProject reconciles idempotently, rejects same-class user scenes, and prevalidates', () => {
  class AlphaScene { constructor() { this.Id = 'alpha'; } }
  class BetaScene { constructor() { this.Id = 'beta'; } }

  const generated = renderGenerated({
    schemaVersion: 1,
    projectId: 'test-game',
    resources: [
      { kind: 'scene', id: 'alpha', script: 'src/content/scenes/AlphaScene.ts', export: 'AlphaScene' },
      { kind: 'scene', id: 'beta', script: 'src/content/scenes/BetaScene.ts', export: 'BetaScene' },
    ],
  });

  const registerProject = loadRegisterProject(generated, {
    '../content/scenes/AlphaScene': { AlphaScene },
    '../content/scenes/BetaScene': { BetaScene },
  });

  function makeGame() {
    const map = new Map();
    return {
      Logger: {},
      Scenes: {
        has: id => map.has(id),
        get: id => map.get(id),
        add: scene => map.set(scene.Id, scene),
        remove: id => map.delete(id),
      },
    };
  }

  // 1. Repeated onReady/remount leaves identical instances in place
  const game = makeGame();
  registerProject(game);
  const firstAlpha = game.Scenes.get('alpha');
  const firstBeta = game.Scenes.get('beta');
  registerProject(game);
  assert.equal(game.Scenes.get('alpha'), firstAlpha);
  assert.equal(game.Scenes.get('beta'), firstBeta);

  // 2. Removed generated scene is restored on next call
  game.Scenes.remove('alpha');
  registerProject(game);
  assert.notEqual(game.Scenes.get('alpha'), firstAlpha);
  assert.equal(game.Scenes.get('beta'), firstBeta);

  // 3. Same-class user registration is rejected, and prevalidation prevents partial mutation
  const gameWithUserConflict = makeGame();
  const userBeta = new BetaScene();
  gameWithUserConflict.Scenes.add(userBeta);
  assert.throws(() => registerProject(gameWithUserConflict), /Conflicting scene registration: beta/);
  assert.equal(gameWithUserConflict.Scenes.has('alpha'), false);
  assert.equal(gameWithUserConflict.Scenes.get('beta'), userBeta);
});

test('v2 generated registration hydrates before add and rolls back a later add failure', () => {
  class Scene { constructor(_logger, config) { this.Id = config.id; this.Elements = []; } }
  class PrefabRegistry { register() {} }
  const SceneSerializer = { populate(scene, data) { scene.Elements.push(...data.elements); } };
  const generated = renderGenerated({ schemaVersion: 2, projectId: 'game', startupSceneId: 'alpha', resources: [
    { kind: 'scene', id: 'alpha', data: 'src/content/scenes/alpha.json' },
    { kind: 'scene', id: 'beta', data: 'src/content/scenes/beta.json' },
  ] });
  const registerProject = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, SceneSerializer, PrefabRegistry },
    '../content/scenes/alpha.json': { default: { version: 1, id: 'alpha', elements: [{ name: 'one' }] } },
    '../content/scenes/beta.json': { default: { version: 1, id: 'beta', elements: [{ name: 'two' }] } },
  });
  const map = new Map();
  let failBeta = true;
  const game = { Logger: {}, Scenes: {
    has: id => map.has(id), get: id => map.get(id),
    add: scene => { if (failBeta && scene.Id === 'beta') throw new Error('add beta failed'); map.set(scene.Id, scene); },
    remove: id => map.delete(id),
  } };
  assert.throws(() => registerProject(game), /add beta failed/);
  assert.equal(map.size, 0);
  failBeta = false;
  registerProject(game);
  assert.deepEqual(map.get('alpha').Elements.map(item => item.name), ['one']);
  const first = map.get('alpha');
  registerProject(game);
  assert.equal(map.get('alpha'), first);
  const existing = new Scene(null, { id: 'beta' });
  map.set('beta', existing);
  assert.throws(() => registerProject(game), /Conflicting scene registration: beta/);
  assert.equal(map.get('alpha'), first);
  assert.equal(map.get('beta'), existing);
});

test('v3 generated registration attaches one map per scene and rejects scripted ownership conflicts', () => {
  class Scene { constructor() { this.Id = 'courtyard'; this.Map = null; } setMap(map) { this.Map = map; } }
  class ManagedTileMap { constructor(data) { this.Id = data.id; } }
  class PrefabRegistry { register() {} }
  const generated = renderGenerated({ schemaVersion: 3, projectId: 'game', startupSceneId: 'courtyard', resources: [
    { kind: 'scene', id: 'courtyard', script: 'src/content/scenes/Courtyard.ts', export: 'Scene', mapId: 'ground' },
    { kind: 'map', id: 'ground', format: 'maverick-map-v1', data: 'src/content/maps/ground.map.json' },
  ] });
  const registerProject = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, ManagedTileMap, PrefabRegistry },
    '../content/scenes/Courtyard': { Scene },
    '../content/maps/ground.map.json': { default: { schemaVersion: 1, id: 'ground' } },
  });
  const scenes = new Map();
  const game = { Logger: {}, Scenes: { has: id => scenes.has(id), get: id => scenes.get(id), add: scene => scenes.set(scene.Id, scene), remove: id => scenes.delete(id) } };
  registerProject(game);
  const first = scenes.get('courtyard');
  assert.equal(first.Map.Id, 'ground');
  registerProject(game);
  assert.equal(scenes.get('courtyard'), first);
  scenes.delete('courtyard');
  registerProject(game);
  assert.notEqual(scenes.get('courtyard').Map, first.Map);
  class OwnedScene extends Scene { constructor() { super(); this.Map = { Id: 'script-map' }; } }
  const conflicted = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, ManagedTileMap, PrefabRegistry },
    '../content/scenes/Courtyard': { Scene: OwnedScene },
    '../content/maps/ground.map.json': { default: { schemaVersion: 1, id: 'ground' } },
  });
  const other = new Map();
  assert.throws(() => conflicted({ Logger: {}, Scenes: { has: id => other.has(id), get: id => other.get(id), add: scene => other.set(scene.Id, scene), remove: id => other.delete(id) } }), /already owns a map/);
  assert.equal(other.size, 0);
});

test('v3 generated sound registration reconciles, rejects foreign IDs and rolls back on scene failure', () => {
  class Scene { constructor(_logger, config) { this.Id = config.id; } }
  class PrefabRegistry { register() {} }
  const cue = { schemaVersion: 1, id: 'jump', role: 'sfx', volume: 0.8, loop: false };
  const generated = renderGenerated({ schemaVersion: 3, projectId: 'sample', startupSceneId: 'starter', resources: [
    { kind: 'scene', id: 'starter', data: 'src/content/scenes/starter.scene.json' },
    { kind: 'sound', id: 'jump', format: 'maverick-sound-v1', data: 'src/content/audio/jump.sound.json', asset: 'src/content/audio/jump.wav' },
  ] });
  const registerProject = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, PrefabRegistry, SceneSerializer: { populate() {} } },
    '../content/scenes/starter.scene.json': { default: { version: 1, id: 'starter', elements: [] } },
    '../content/audio/jump.sound.json': { default: cue },
    '../content/audio/jump.wav?url': { default: 'fixture.wav' },
  });
  assert.equal(registerProject.generatedExports.getManagedSound('jump').volume, 0.8);
  function makeGame(failAdd = false) {
    const registrations = new Map(), scenes = new Map();
    return { Logger: {}, Sounds: { getSourceRegistration: id => registrations.get(id) ?? null,
      addSource: (id, url) => registrations.set(id, { url }), unload: id => registrations.delete(id) },
    Scenes: { has: id => scenes.has(id), get: id => scenes.get(id), add: scene => { if (failAdd) throw new Error('scene add failed'); scenes.set(scene.Id, scene); }, remove: id => scenes.delete(id) }, registrations, scenes };
  }
  const game = makeGame();
  registerProject(game); const token = game.registrations.get('jump');
  assert.equal(token.url, 'fixture.wav');
  registerProject(game); assert.equal(game.registrations.get('jump'), token);
  game.Sounds.unload('jump'); registerProject(game); assert.notEqual(game.registrations.get('jump'), token);
  const foreign = makeGame(); foreign.Sounds.addSource('jump', 'foreign.wav');
  assert.throws(() => registerProject(foreign), /Conflicting sound source/); assert.equal(foreign.scenes.size, 0);
  const failed = makeGame(true);
  assert.throws(() => registerProject(failed), /scene add failed/); assert.equal(failed.registrations.size, 0);
});

test('v3 generated font registration reconciles, rejects foreign IDs and rolls back on scene failure', async () => {
  class Scene { constructor(_logger, config) { this.Id = config.id; } }
  class PrefabRegistry { register() {} }
  const style = { schemaVersion: 1, id: 'heading', size: '24px', color: '#ffffff', weight: 'bold', style: 'normal' };
  const generated = renderGenerated({ schemaVersion: 3, projectId: 'sample', startupSceneId: 'starter', resources: [
    { kind: 'scene', id: 'starter', data: 'src/content/scenes/starter.scene.json' },
    { kind: 'font', id: 'heading', format: 'maverick-font-v1', data: 'src/content/fonts/heading.font.json', asset: 'src/content/fonts/heading.ttf' },
  ] });
  const registerProject = loadRegisterProject(generated, {
    '@morvillestudios/maverick': { Scene, PrefabRegistry, SceneSerializer: { populate() {} } },
    '../content/scenes/starter.scene.json': { default: { version: 1, id: 'starter', elements: [] } },
    '../content/fonts/heading.font.json': { default: style },
    '../content/fonts/heading.ttf?url': { default: 'fixture.ttf' },
  });
  assert.equal(registerProject.generatedExports.getManagedFont('heading').family, 'maverick-sample-heading');
  await registerProject.generatedExports.preloadManagedFonts();
  function makeGame(failAdd = false) {
    const fonts = new Map(), scenes = new Map();
    return { Logger: {}, Fonts: { has: id => fonts.has(id), get: id => fonts.get(id), add: (id, value) => fonts.set(id, { ...value }), remove: id => fonts.delete(id) },
      Scenes: { has: id => scenes.has(id), get: id => scenes.get(id), add: scene => { if (failAdd) throw new Error('scene add failed'); scenes.set(scene.Id, scene); }, remove: id => scenes.delete(id) }, fonts, scenes };
  }
  const game = makeGame(); registerProject(game);
  const first = game.fonts.get('heading');
  registerProject(game); assert.equal(game.fonts.get('heading'), first);
  game.Fonts.remove('heading'); registerProject(game); assert.notEqual(game.fonts.get('heading'), first);
  const foreign = makeGame(); foreign.Fonts.add('heading', { family: 'foreign' });
  assert.throws(() => registerProject(foreign), /Conflicting font registration/); assert.equal(foreign.scenes.size, 0);
  const failed = makeGame(true);
  assert.throws(() => registerProject(failed), /scene add failed/); assert.equal(failed.fonts.size, 0);
});

test('recovery is repeatable after interruption and rejects symlinks or invalid journal paths', t => {
  const root = project(t);
  const relative = 'src/content/spritesheets/marker.json';
  const target = path.join(root, relative);
  const before = fs.readFileSync(target);
  const indexBefore = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const journal = path.join(root, '.maverick-transaction');
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'backup-0'), before);
  fs.writeFileSync(path.join(journal, 'backup-1'), indexBefore);
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({
    paths: [relative, 'maverick.project.json'],
    existed: [true, true],
  }));

  // Simulate interruption during recovery by corrupting target again and running recover twice
  fs.writeFileSync(target, 'partial-1');
  assert.equal(recover(root), true);
  assert.deepEqual(fs.readFileSync(target), before);
  assert.equal(fs.existsSync(journal), false);

  // Re-create journal to verify idempotent second recovery if interrupted before journal cleanup
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'backup-0'), before);
  fs.writeFileSync(path.join(journal, 'backup-1'), indexBefore);
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({
    paths: [relative, 'maverick.project.json'],
    existed: [true, true],
  }));
  fs.writeFileSync(target, 'partial-2');
  assert.equal(recover(root), true);
  assert.deepEqual(fs.readFileSync(target), before);
  validate(root);

  // Reject invalid journal path (not ending with maverick.project.json or escaping)
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({
    paths: ['../escape.txt', 'maverick.project.json'],
    existed: [false, true],
  }));
  assert.throws(() => recover(root), /Invalid operation path|escapes/);
  fs.rmSync(journal, { recursive: true, force: true });

  // Reject changed symlink at target during recovery
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-recover-sym-'));
  t.after(() => fs.rmSync(outside, { recursive: true, force: true }));
  fs.mkdirSync(journal);
  fs.writeFileSync(path.join(journal, 'backup-0'), before);
  fs.writeFileSync(path.join(journal, 'backup-1'), indexBefore);
  fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({
    paths: ['src/content/spritesheets/linked/marker.json', 'maverick.project.json'],
    existed: [true, true],
  }));
  makeDirSymlink(t, outside, path.join(root, 'src/content/spritesheets/linked'));
  assert.throws(() => recover(root), /symlink not allowed/);
  fs.rmSync(journal, { recursive: true, force: true });
});

test('loading plans include unmanaged starter assets and reject broken or ambiguous references', t => {
  const index = validate(project(t)).index;
  const key = 'spritesheet:marker';
  assert.match(renderGenerated(index), /shared: \["spritesheet:marker"\]/);
  index.loading = { logo: 'marker', scenes: { starter: { required: [key] } } };
  const code = renderGenerated(index);
  assert.match(code, /shared: \[\]/);
  assert.match(code, /logo: new URL/);
  index.loading.scenes.starter.optional = [key];
  assert.throws(() => renderGenerated(index), /Ambiguous loading/);
  index.loading.scenes.starter.optional = ['sound:missing'];
  assert.throws(() => renderGenerated(index), /Missing loading resource/);
  index.loading.scenes = { gone: {} };
  assert.throws(() => renderGenerated(index), /Missing loading scene/);
  index.loading = { logo: 'missing' };
  assert.throws(() => renderGenerated(index), /Missing loading logo/);
});
