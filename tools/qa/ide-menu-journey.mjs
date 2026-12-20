import assert from 'node:assert/strict';
import { webcrypto } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { openUiProject, readManagedUILayout, createUILayoutBundle } from '../editor/ui-project.mjs';
import { createUiTemplate } from '../editor/ui-templates.mjs';
import { openManagedProject } from '../editor/managed-project.mjs';
import { openCodeProject, readCodeSource, createCodeSaveBundle } from '../editor/code-project.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { applyOperation, validate } = require('../../packages/create-maverick/lib/project.cjs');
globalThis.crypto ??= webcrypto;
const artifacts = path.join(repo, '.artifacts');
fs.mkdirSync(artifacts, { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(artifacts, 'ide-menu-')), 'game');
const offline = process.env.MAVERICK_JOURNEY_OFFLINE === '1';

function directoryHandle(dir) {
  return {
    async getDirectoryHandle(name) { const target = path.join(dir, name); if (!fs.statSync(target).isDirectory()) throw new Error(`Not a directory: ${target}`); return directoryHandle(target); },
    async *entries() { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) yield [entry.name, { kind: entry.isDirectory() ? 'directory' : 'file' }]; },
    async getFileHandle(name) { const target = path.join(dir, name); return { async getFile() {
      return { async arrayBuffer() { const bytes = fs.readFileSync(target); return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length); },
        async text() { return fs.readFileSync(target, 'utf8'); } };
    } }; },
  };
}
function npm(args, cwd) {
  const cli = process.env.npm_execpath;
  if (!cli?.endsWith('.js')) throw new Error('Run through npm run verify:ide-menu.');
  return execFileSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}
function authorLayout(template, id) {
  const layout = createUiTemplate(template, id);
  const keys = {
    title: { heading: 'title', play: 'play', settings: 'settings' },
    pause: { heading: 'paused', resume: 'resume', settings: 'settings', quit: 'quit' },
    settings: { heading: 'settings', back: 'back' },
    'save-load': { back: 'back', save: 'save', load: 'load' },
  }[id] ?? {};
  for (const node of layout.nodes) if (keys[node.id] && node.text !== undefined) { delete node.text; node.textKey = keys[node.id]; }
  if (id === 'pause') layout.nodes.push({ id: 'save-load', type: 'button', bounds: { x: 230, y: 284, width: 180, height: 38 }, text: 'Save / Load', command: 'open-save-load', focusOrder: 4 });
  if (id === 'settings') {
    layout.nodes.push({ id: 'language', type: 'label', bounds: { x: 160, y: 202, width: 140, height: 24 }, textKey: 'language' });
    layout.nodes.push({ id: 'english', type: 'button', bounds: { x: 306, y: 202, width: 80, height: 30 }, text: 'English', command: 'set-locale-en', focusOrder: 3 });
    layout.nodes.push({ id: 'filipino', type: 'button', bounds: { x: 394, y: 202, width: 80, height: 30 }, text: 'Filipino', command: 'set-locale-fil', focusOrder: 4 });
    layout.nodes.find(node => node.id === 'back').focusOrder = 5;
  }
  return layout;
}

let stage = 'scaffold';
try {
  console.log(`Menu pilot fixture: ${root}`);
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'menu-pilot'], { cwd: repo, stdio: 'pipe' });
  const handle = directoryHandle(root);
  stage = 'author five layouts';
  for (const [template, id] of [['title', 'title'], ['hud', 'hud'], ['pause', 'pause'], ['settings', 'settings'], ['save-load', 'save-load']]) {
    const layout = authorLayout(template, id);
    applyOperation(root, createUILayoutBundle(await openUiProject(handle), layout));
    assert.deepEqual((await readManagedUILayout(await openUiProject(handle), id)).layout, layout);
  }
  stage = 'author typed menu code through Code Studio adapter';
  for (const [relative, fixture] of [['src/game/MyGame.ts', 'MyGame.ts'], ['src/main.ts', 'main.ts']]) {
    const codeProject = await openCodeProject(handle);
    await readCodeSource(codeProject, relative);
    applyOperation(root, createCodeSaveBundle(codeProject, relative, fs.readFileSync(path.join(repo, 'tools/qa/fixtures/menu-pilot', fixture), 'utf8')));
  }
  stage = 'check project';
  const project = await openManagedProject(handle);
  assert.deepEqual(project.index.resources.filter(item => item.kind === 'ui').map(item => item.id).sort(), ['hud', 'pause', 'save-load', 'settings', 'title']);
  const checked = validate(root);
  assert.match(checked.generated, /getManagedUILayout/);
  const beforeIndex = fs.readFileSync(path.join(root, 'maverick.project.json'));
  const beforeGenerated = fs.readFileSync(path.join(root, 'src/generated/registerProject.ts'));
  const stale = await openUiProject(handle);
  const { layout: title } = await readManagedUILayout(stale, 'title');
  title.nodes.push({ id: 'duplicate', ...title.nodes[0] });
  assert.throws(() => applyOperation(root, createUILayoutBundle(stale, title)), /duplicate|invalid|UI/);
  assert.deepEqual(fs.readFileSync(path.join(root, 'maverick.project.json')), beforeIndex);
  assert.deepEqual(fs.readFileSync(path.join(root, 'src/generated/registerProject.ts')), beforeGenerated);
  stage = 'packed runtime and built game';
  const tarball = npm(['pack', '--pack-destination', artifacts, '--silent'], repo).trim().split(/\r?\n/).at(-1);
  if (!tarball?.endsWith('.tgz')) throw new Error('npm pack did not return a tarball.');
  npm(['install', ...(offline ? ['--offline'] : []), '--cache', path.join(artifacts, 'npm-cache'), '--no-audit', '--no-fund', path.join(artifacts, tarball)], root);
  npm(['run', 'build'], root);
  assert.match(fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8'), /src="\.\/assets\//);
  stage = 'TypeScript diagnostics and recovery';
  const gamePath = 'src/game/MyGame.ts';
  const originalGame = fs.readFileSync(path.join(root, gamePath), 'utf8');
  let codeProject = await openCodeProject(handle);
  await readCodeSource(codeProject, gamePath);
  applyOperation(root, createCodeSaveBundle(codeProject, gamePath, originalGame + '\nconst invalidPilotType: MissingPilotType = 1;\n'));
  let failed = false;
  try { npm(['run', 'diagnose:project'], root); } catch { failed = true; }
  assert.equal(failed, true, 'TypeScript diagnostic command should fail for an unknown type');
  const reportPath = path.join(root, '.artifacts/diagnostics.json');
  const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
  assert.ok(report.entries.some(entry => entry.stage === 'typecheck' && entry.path === gamePath && entry.code === 'TS2304' && entry.resourceId === 'project:menu-pilot'));
  codeProject = await openCodeProject(handle);
  await readCodeSource(codeProject, gamePath);
  applyOperation(root, createCodeSaveBundle(codeProject, gamePath, originalGame));
  npm(['run', 'diagnose:project'], root);
  assert.deepEqual(JSON.parse(fs.readFileSync(reportPath, 'utf8')).entries, []);
  console.log(`PASS: five managed UI layouts → checked Code Studio typed game edits → reopen/check → packed relative build (${root})`);
} catch (error) {
  console.error(`FAIL at ${stage}: ${error.message}`);
  console.error(`Fixture retained for inspection: ${root}`);
  process.exitCode = 1;
}
