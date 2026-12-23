import installProjectTools from '../../packages/create-maverick/lib/install-project-tools.cjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const pilot = process.argv[2];
const archive = process.argv[3] && path.resolve(process.argv[3]);
if (!['circus', 'kungfu', 'management'].includes(pilot)) throw new Error('Pass circus, kungfu or management.');
const repo = path.resolve('.');
const source = path.join(repo, 'examples', pilot);
fs.mkdirSync(path.join(repo, '.artifacts'), { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(repo, '.artifacts', `ide-packed-${pilot}-`)), 'game');
fs.mkdirSync(root, { recursive: true });
for (const name of ['src', 'index.html', 'package.json', 'tsconfig.json', 'maverick.project.json']) {
  fs.cpSync(path.join(source, name), path.join(root, name), { recursive: true });
}
if (pilot === 'circus') {
  fs.copyFileSync(path.join(source, 'maverick-logo.png'), path.join(root, 'maverick-logo.png'));
  fs.writeFileSync(path.join(root, 'maverick.esm.js'), "export * from '@morvillestudios/maverick';\n");
  fs.copyFileSync(path.join(source, 'maverick.esm.d.ts'), path.join(root, 'maverick.esm.d.ts'));
}
fs.mkdirSync(path.join(root, 'tools'), { recursive: true });
installProjectTools(root);
const require = createRequire(import.meta.url);
const { validate } = require('../../packages/create-maverick/lib/project.cjs');
const checked = validate(root);
assert.equal(checked.index.schemaVersion, pilot === 'management' ? 6 : 5);
if (archive) {
  // Keep the example's game and assets. Use the same editor that the CLI installs.
  const kit = pilot === 'management' ? source : path.join(repo, 'packages/create-maverick/template');
  const editor = path.join(root, 'tools/editor');
  fs.cpSync(path.join(kit, 'tools/editor'), editor, { recursive: true });
  fs.copyFileSync(path.join(kit, 'vite.config.cjs'), path.join(root, 'vite.config.cjs'));
  if (pilot !== 'management') {
    const html = path.join(editor, 'index.html');
    fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace('__MAVERICK_PROJECT_ID__', JSON.stringify(checked.index.projectId)));
  }
  // npm install from the fixture so a file dependency cannot resolve to the repository root.
  const npm = process.env.npm_execpath;
  assert.ok(npm, 'Run through npm run verify:npm -- --local-only');
  execFileSync(process.execPath, [npm, 'install', '--include=dev', '--ignore-scripts', '--no-save', '--no-audit', '--no-fund', archive], { cwd: root, stdio: 'inherit' });
  const installed = path.join(root, 'node_modules/@morvillestudios/maverick');
  assert.equal(fs.realpathSync(installed), installed);
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/.package-lock.json'), 'utf8'));
  const hash = createHash('sha512').update(fs.readFileSync(archive)).digest('base64');
  assert.equal(lock.packages['node_modules/@morvillestudios/maverick'].integrity, 'sha512-' + hash);
  // The Node 20 CI job needs the built-in WebSocket client enabled for DevTools.
  const flags = typeof WebSocket === 'undefined' ? ['--experimental-websocket'] : [];
  execFileSync(process.execPath, [...flags, 'tools/qa/browser-editor-journey.mjs', root], { cwd: repo, stdio: 'inherit' });
}
console.log(JSON.stringify({ pilot, root, resources: checked.index.resources.length }, null, 2));
