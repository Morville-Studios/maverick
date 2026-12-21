import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openManagedProject, createManagedSceneOperation, createManagedObjectOperation, createSceneOperation, selectStartupSceneOperation, readManagedScene } from '../editor/managed-project.mjs';
import { openSpriteProject, readSpriteSheet, spriteSaveBundle } from '../editor/sprite-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
const { makePng } = require('../../packages/create-maverick/test/png-fixture.cjs');
globalThis.crypto ??= webcrypto;
const offline = process.env.MAVERICK_JOURNEY_OFFLINE === '1';

function directoryHandle(root) {
  return {
    async getDirectoryHandle(name) { return directoryHandle(path.join(root, name)); },
    async getFileHandle(name) {
      const target = path.join(root, name);
      return { async getFile() {
        return {
          name, type: name.endsWith('.png') ? 'image/png' : 'application/json',
          async arrayBuffer() { const bytes = fs.readFileSync(target); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); },
          async text() { return fs.readFileSync(target, 'utf8'); },
        };
      } };
    },
  };
}

function npm(args, cwd) {
  const cli = process.env.npm_execpath;
  if (!cli?.endsWith('.js')) throw new Error('Run through npm run verify:ide-frame.');
  return execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

const fighterSource = `import { GameElement, FrameAnimationController, frameRegionsOverlap, type ElementFactory, type Game } from '@morvillestudios/maverick';
import { getManagedSheet, getManagedClip } from '../../generated/registerProject';

export const createFighter: ElementFactory = (logger, config, state) => new Fighter(logger, config, state);

class Fighter extends GameElement {
  private frames: FrameAnimationController | null = null;

  onUpdate(game: Game, dtSeconds: number): void {
    if (!this.frames) {
      const clipId = this.Config.name === 'attacker' ? 'fighter-combo' : 'fighter-idle';
      this.frames = new FrameAnimationController(this, getManagedSheet('fighter'), [getManagedClip(clipId)]);
      this.frames.play(clipId);
    }
    this.frames.update(dtSeconds);
    if (this.Config.name !== 'attacker') return;
    const target = game.Scenes.Current?.Elements.get('target') as Fighter;
    if (!target.frames) return;
    const source = this.frames.WorldRegions;
    const destination = target.frames.WorldRegions;
    const contact = frameRegionsOverlap(source, destination, 'hit', 'hurt');
    const hit = source.find(region => region.role === 'hit');
    const hurt = destination.find(region => region.role === 'hurt');
    const hook = globalThis as typeof globalThis & { __maverickFramePilot?: { states: Array<unknown> } };
    hook.__maverickFramePilot ??= { states: [] };
    const state = { frame: this.frames.CurrentFrameId, contact,
      hit: hit ? [hit.x, hit.y, hit.width, hit.height] : null,
      hurt: hurt ? [hurt.x, hurt.y, hurt.width, hurt.height] : null };
    const previous = hook.__maverickFramePilot.states.at(-1) as typeof state | undefined;
    if (!previous || previous.frame !== state.frame || previous.contact !== state.contact) hook.__maverickFramePilot.states.push(state);
  }

  onDraw(game: Game): void { game.Viewport.drawElement(this); }
}
`;

const artifacts = path.join(repo, '.artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(artifacts, 'ide-frame-')), 'game');
let stage = 'scaffold';
try {
  console.log(`Frame pilot fixture: ${root}`);
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'frame-pilot'], { cwd: repo, stdio: 'pipe' });
  const handle = directoryHandle(root);

  stage = 'author sprite sheet and clips';
  const sheet = { schemaVersion: 1, id: 'fighter', image: { width: 96, height: 64 }, renderScale: 2,
    frames: [
      { id: 'idle', rect: { x: 0, y: 0, width: 32, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
        { id: 'body', role: 'body', x: 8, y: 10, width: 12, height: 40 },
        { id: 'hurt', role: 'hurt', x: 4, y: 6, width: 20, height: 44 }] },
      { id: 'attack', rect: { x: 48, y: 0, width: 48, height: 64 }, pivot: { x: 12, y: 50 }, regions: [
        { id: 'body', role: 'body', x: 8, y: 10, width: 12, height: 40 },
        { id: 'hit', role: 'hit', x: 28, y: 12, width: 20, height: 12 }] },
    ] };
  const bytes = makePng(96, 64);
  const image = { name: 'fighter.png', type: 'image/png', async arrayBuffer() { return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength); } };
  const clips = [
    { schemaVersion: 1, id: 'fighter-combo', sheet: 'fighter', frames: ['idle', 'attack'], fps: 2, loop: false },
    { schemaVersion: 1, id: 'fighter-idle', sheet: 'fighter', frames: ['idle'], fps: 2, loop: true },
  ];
  applyOperation(root, await spriteSaveBundle(await openSpriteProject(handle), sheet, image, clips));
  assert.deepEqual((await readSpriteSheet(await openSpriteProject(handle), 'fighter')).metadata, sheet);

  stage = 'author objects and scene';
  let project = await openManagedProject(handle);
  applyOperation(root, createManagedObjectOperation(project, 'fighter'));
  project = await openManagedProject(handle);
  const script = project.index.resources.find(item => item.kind === 'object' && item.id === 'fighter').script;
  const scriptBytes = fs.readFileSync(path.join(root, script));
  applyOperation(root, { schemaVersion: 2, expectedRevision: project.revision,
    expectedFiles: { [script]: createHash('sha256').update(scriptBytes).digest('hex') }, index: project.index,
    writes: [{ path: script, contentBase64: Buffer.from(fighterSource).toString('base64') }], deletes: [] });
  project = await openManagedProject(handle);
  applyOperation(root, createManagedSceneOperation(project, 'arena'));
  project = await openManagedProject(handle);
  const scene = await readManagedScene(project, 'arena');
  scene.elements.push(
    { name: 'attacker', type: 'fighter', pos: { x: 200, y: 180 }, size: { width: 32, height: 64, scale: 1 }, flipX: true, spriteScale: 1.5 },
    { name: 'target', type: 'fighter', pos: { x: 120, y: 180 }, size: { width: 32, height: 64, scale: 1 }, spriteScale: 1 },
  );
  applyOperation(root, createSceneOperation(project, 'arena', scene));
  project = await openManagedProject(handle);
  applyOperation(root, selectStartupSceneOperation(project, 'arena'));
  const checked = validate(root);
  assert.equal(checked.index.startupSceneId, 'arena');
  assert.deepEqual((await readManagedScene(await openManagedProject(handle), 'arena')).elements.map(item => item.type), ['fighter', 'fighter']);
  assert.match(checked.generated, /fighter-combo/);
  assert.match(checked.generated, /fighter-idle/);

  stage = 'packed runtime and built game';
  const tarball = npm(['pack', '--pack-destination', artifacts, '--silent'], repo).trim().split(/\r?\n/).at(-1);
  if (!tarball?.endsWith('.tgz')) throw new Error('npm pack did not return a tarball.');
  npm(['install', ...(offline ? ['--offline'] : []), '--cache', path.join(artifacts, 'npm-cache'), '--no-audit', '--no-fund', path.join(artifacts, tarball)], root);
  npm(['run', 'build'], root);
  const html = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
  assert.match(html, /src="\.\/assets\//);
  const assets = path.join(root, 'dist/assets');
  const spriteBytes = Buffer.from(bytes);
  const embedded = 'data:image/png;base64,' + spriteBytes.toString('base64');
  assert.ok(fs.readdirSync(assets).some(name => {
    const output = fs.readFileSync(path.join(assets, name));
    return name.endsWith('.js') ? output.includes(embedded) : output.equals(spriteBytes);
  }), 'managed PNG must be bundled or emitted');
  console.log(`PASS: managed nonuniform sprite/clip → scene/object → reopen/check → packed runtime → relative build (${root})`);
} catch (error) {
  console.error(`FAIL at ${stage}: ${error.message}`);
  console.error(`Fixture retained for inspection: ${root}`);
  process.exitCode = 1;
}
