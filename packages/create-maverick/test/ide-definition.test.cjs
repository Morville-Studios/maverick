'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { resolveDefinition } = require('../template/tools/editor/ide-definition.cjs');

test('Code Studio resolves unsaved local and imported definitions while excluding foreign or generated files', t => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-definition-'));
  t.after(() => { if (!path.resolve(parent).startsWith(path.resolve(os.tmpdir()) + path.sep)) throw new Error('Unsafe cleanup'); fs.rmSync(parent, { recursive: true, force: true }); });
  const root = path.join(parent, 'game');
  execFileSync(process.execPath, [path.join(__dirname, '../bin/create-maverick.js'), root], { cwd: path.join(__dirname, '../../..') });
  const index = JSON.parse(fs.readFileSync(path.join(root, 'maverick.project.json'), 'utf8'));
  const scenePath = 'src/content/scenes/StarterScene.ts';
  const original = fs.readFileSync(path.join(root, scenePath), 'utf8');
  const localSource = `${original}\nconst localAnswer = 42;\nlocalAnswer;\n`;
  const local = resolveDefinition(root, index, { projectId: index.projectId, path: scenePath, source: localSource, position: localSource.lastIndexOf('localAnswer') + 2 }, ts);
  assert.equal(local.found, true);
  assert.equal(local.path, scenePath);
  assert.equal(local.line, original.split('\n').length + 1);
  assert.equal(fs.readFileSync(path.join(root, scenePath), 'utf8'), original, 'navigation must not write the unsaved source');

  const helperPath = path.join(root, 'src/content/systems/navigation.ts');
  fs.writeFileSync(helperPath, 'export const helpful = 5;\n');
  const importedSource = `import { helpful } from '../systems/navigation';\n${original}\nhelpful;\n`;
  const imported = resolveDefinition(root, index, { projectId: index.projectId, path: scenePath, source: importedSource, position: importedSource.lastIndexOf('helpful') + 2 }, ts);
  assert.equal(imported.found, true);
  assert.equal(imported.path, 'src/content/systems/navigation.ts');
  assert.equal(imported.line, 1);
  assert.throws(() => resolveDefinition(root, index, { projectId: 'foreign', path: scenePath, source: original, position: 0 }, ts), /different Maverick project/);
  assert.throws(() => resolveDefinition(root, index, { projectId: index.projectId, path: '../secret.ts', source: original, position: 0 }, ts), /authored source/);
  assert.throws(() => resolveDefinition(root, index, { projectId: index.projectId, path: 'src/generated/registerProject.ts', source: original, position: 0 }, ts), /authored source/);
  assert.throws(() => resolveDefinition(root, index, { projectId: index.projectId, path: scenePath, source: 'x'.repeat(1024 * 1024 + 1), position: 0 }, ts), /exceeds 1 MiB/);
});
