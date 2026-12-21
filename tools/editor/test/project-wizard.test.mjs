import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { renderWizardProject, writeWizardProject } from '../project-wizard-files.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);
const { validate } = require('../../../packages/create-maverick/lib/project.cjs');
const manifest = JSON.parse(fs.readFileSync(path.join(repo, 'tools/editor/new-project-template.json'), 'utf8'));

function temp(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-wizard-'));
  t.after(() => {
    const safe = path.resolve(root).startsWith(path.resolve(os.tmpdir()) + path.sep);
    if (!safe) throw new Error(`Refusing to remove unexpected temp path: ${root}`);
    fs.rmSync(root, { recursive: true, force: true });
  });
  return root;
}

function directoryHandle(root, failName = null, onFailure = () => {}) {
  return {
    name: path.basename(root),
    async *entries() { for (const name of fs.readdirSync(root)) yield [name, null]; },
    async getDirectoryHandle(name, options = {}) {
      const target = path.join(root, name);
      if (options.create) fs.mkdirSync(target, { recursive: true });
      if (!fs.statSync(target).isDirectory()) throw new Error(`Not a directory: ${name}`);
      return directoryHandle(target, failName, onFailure);
    },
    async getFileHandle(name, options = {}) {
      const target = path.join(root, name);
      if (options.create && !fs.existsSync(target)) fs.writeFileSync(target, '');
      if (!fs.existsSync(target)) throw new Error(`Missing file: ${name}`);
      return { async createWritable() {
        return { async write(bytes) {
          if (name === failName) { onFailure(); throw new Error(`Simulated write failure: ${name}`); }
          fs.writeFileSync(target, bytes);
        }, async close() {} };
      } };
    },
    async removeEntry(name) {
      const target = path.join(root, name);
      if (fs.statSync(target).isDirectory()) fs.rmdirSync(target);
      else fs.unlinkSync(target);
    },
  };
}

test('project wizard manifest matches CLI scaffold and custom settings byte for byte', t => {
  execFileSync(process.execPath, [path.join(repo, 'tools/qa/sync-project-wizard-template.mjs'), '--check'], { cwd: repo });
  const root = path.join(temp(t), 'wizard-parity');
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'parity-id', '--width', '960', '--height', '540', '--base-path', '/games/wizard-parity/'], { cwd: repo });
  const rendered = renderWizardProject(manifest, { projectName: 'wizard-parity', projectId: 'parity-id', width: 960, height: 540, basePath: '/games/wizard-parity/' });
  const paths = new Set(rendered.files.map(file => file.path));
  function walk(dir, relative = '') {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const next = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(path.join(dir, entry.name), next);
      else assert.ok(paths.delete(next), `Unexpected CLI file ${next}`);
    }
  }
  walk(root);
  assert.deepEqual([...paths], [], 'Wizard has extra files missing from CLI scaffold');
  for (const file of rendered.files) assert.deepEqual(Buffer.from(file.bytes), fs.readFileSync(path.join(root, file.path)), file.path);
  assert.equal(validate(root).index.projectId, 'parity-id');
  assert.match(JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).scripts.build, /--base=\/games\/wizard-parity\/$/);
});

test('wizard scene and startup choices match checked CLI projects', t => {
  for (const template of ['starter', 'blank', 'platformer', 'top-down', 'isometric', 'visual-game']) for (const startupScene of ['starter', 'title']) {
    const projectName = `preset-${template}-${startupScene}`, root = path.join(temp(t), projectName);
    const advanced = template === 'isometric', width = advanced ? 960 : 640, height = advanced ? 540 : 360;
    const extra = advanced ? ['--renderer', 'webgl2', '--input-preset', 'keyboard-gamepad'] : [];
    execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'preset-game',
      '--template', template, '--startup-scene', startupScene, '--width', String(width), '--height', String(height), ...extra], { cwd: repo });
    const rendered = renderWizardProject(manifest, { projectName, projectId: 'preset-game', width, height, template, startupScene,
      ...(advanced ? { renderer: 'webgl2', inputPreset: 'keyboard-gamepad' } : {}) });
    const expected = new Map(rendered.files.map(file => [file.path, Buffer.from(file.bytes)]));
    for (const entry of ['CLAUDE.md', 'GEMINI.md', '.github/copilot-instructions.md']) {
      const contents = expected.get(entry)?.toString() ?? '';
      const link = contents.match(/\]\(([^)]+)\)/)?.[1];
      assert.ok(link, entry);
      assert.equal(path.posix.join(path.posix.dirname(entry), link), 'AGENTS.md');
    }
    const instructions = expected.get('AGENTS.md')?.toString() ?? '';
    assert.match(instructions, /First step for every task/);
    assert.match(instructions, /Do not duplicate engine behavior/);
    assert.match(instructions, /node_modules\/@morvillestudios\/maverick\/docs\/AI-GUIDE\.md/);
    assert.match(expected.get('README.md').toString(), /\[AGENTS\.md\]\(AGENTS\.md\)/);
    function walk(dir, relative = '') {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const next = relative ? `${relative}/${entry.name}` : entry.name;
        if (entry.isDirectory()) walk(path.join(dir, entry.name), next);
        else {
          assert.deepEqual(fs.readFileSync(path.join(dir, entry.name)), expected.get(next), `${template}/${startupScene}: ${next}`);
          expected.delete(next);
        }
      }
    }
    walk(root);
    assert.deepEqual([...expected.keys()], [], `${template}/${startupScene}: wizard-only files`);
    const checked = validate(root);
    assert.equal(checked.index.startupSceneId, startupScene);
    assert.ok(checked.index.resources.some(item => item.kind === 'scene' && item.id === 'starter'));
    if (startupScene === 'title') assert.ok(checked.index.resources.some(item => item.kind === 'scene' && item.id === 'title'));
    if (advanced) {
      assert.equal(checked.index.resources.find(item => item.kind === 'scene' && item.id === 'starter').mapId, 'ground');
      const data = JSON.parse(fs.readFileSync(path.join(root, 'src/content/maps/ground.map.json')));
      assert.deepEqual(data.origin, { x: 480, y: 190 });
      assert.equal(data.layers[0].data[16], 'stone');
      assert.equal(data.palette.find(tile => tile.id === 'stone').solid, true);
    }
    fs.writeFileSync(path.join(root, 'tsconfig.qa.json'), JSON.stringify({
      extends: './tsconfig.json',
      compilerOptions: { baseUrl: '.', paths: { '@morvillestudios/maverick': [path.join(repo, 'dist/index.d.ts')] } },
    }));
    execFileSync(process.execPath, [path.join(repo, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.qa.json'], { cwd: root, stdio: 'pipe' });
  }
});

test('project wizard writes only an empty folder and rolls back a failed creation', async t => {
  const root = temp(t);
  const rendered = renderWizardProject(manifest, { projectName: 'wizard-game', projectId: 'wizard-game', width: 640, height: 360 });
  fs.writeFileSync(path.join(root, 'existing.txt'), 'keep');
  await assert.rejects(writeWizardProject(directoryHandle(root), rendered), /not empty/);
  assert.deepEqual(fs.readdirSync(root), ['existing.txt']);
  fs.unlinkSync(path.join(root, 'existing.txt'));
  let markerSeen = false;
  await assert.rejects(writeWizardProject(directoryHandle(root, 'MyGame.ts', () => { markerSeen = fs.existsSync(path.join(root, '.maverick-init-in-progress.json')); }), rendered), /Simulated write failure/);
  assert.equal(markerSeen, true, 'Interrupted creation must be visibly marked before all files are written');
  assert.deepEqual(fs.readdirSync(root), [], 'Failed creation must remove all files and empty folders it created');
  await writeWizardProject(directoryHandle(root), rendered);
  assert.equal(validate(root).index.projectId, 'wizard-game');
  assert.equal(fs.existsSync(path.join(root, '.maverick-init-in-progress.json')), false);
});

test('project wizard rejects unsafe names and viewport settings before writing', () => {
  assert.throws(() => renderWizardProject(manifest, { projectName: '../bad', projectId: 'safe', width: 640, height: 360 }), /Project name and ID/);
  assert.throws(() => renderWizardProject(manifest, { projectName: 'safe', projectId: 'safe', width: 0, height: 360 }), /Logical width/);
  assert.throws(() => renderWizardProject(manifest, { projectName: 'safe', projectId: 'safe', width: 640, height: 360, template: '../../bad' }), /Unsupported project starter/);
  assert.throws(() => renderWizardProject(manifest, { projectName: 'safe', projectId: 'safe', width: 640, height: 360, startupScene: 'missing' }), /Unsupported startup scene/);
  for (const basePath of ['../', '/games/../', '/games/demo', '/games/demo/;touch', 'https://example.com/']) {
    assert.throws(() => renderWizardProject(manifest, { projectName: 'safe', projectId: 'safe', width: 640, height: 360, basePath }), /Build base path/);
  }
});

test('Three.js wizard and CLI projects share the same entry and registry pins', t => {
  const name = 'native-game', root = path.join(temp(t), name);
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root,
    '--renderer', 'three', '--template', 'isometric', '--project-id', name]);
  const result = renderWizardProject(manifest, { projectName:name, projectId:name, renderer:'three',
    width:640, height:360, template:'isometric' });
  for (const file of result.files) assert.deepEqual(Buffer.from(file.bytes), fs.readFileSync(path.join(root,file.path)),file.path);
  const config = JSON.parse(fs.readFileSync(path.join(root,'package.json')));
  assert.equal(config.devDependencies['@morvillestudios/maverick'], require('../../../package.json').version);
  assert.deepEqual(Object.keys(config.devDependencies).filter(k=>k.startsWith('@morvillestudios/')), ['@morvillestudios/maverick']);
  assert.match(fs.readFileSync(path.join(root,'tools/editor/index.html'),'utf8'),/room-studio.html/);
  assert.match(fs.readFileSync(path.join(root,'tools/editor/room-entry.js'),'utf8'),/@morvillestudios\/maverick\/render3d/);
  assert.doesNotMatch(fs.readFileSync(path.join(root,'src/game/MyGame.ts'),'utf8'),/renderer:|native2D:/);
  for (const renderer of [undefined, 'canvas2d', 'webgl2']) {
    const project = renderWizardProject(manifest, {projectName:name, projectId:name, renderer, width:640, height:360, template:'isometric'});
    assert.equal(project.renderer, 'three');
    assert.deepEqual(project.files, result.files);
  }
});
