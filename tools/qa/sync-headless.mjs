import ts from 'typescript';
import assert from 'node:assert/strict';
import installProjectTools from '../../packages/create-maverick/lib/install-project-tools.cjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const write = process.argv.includes('--write');
if (write === process.argv.includes('--check')) throw Error('Use --write or --check.');
// The offline project checker runs before npm install. Compile the engine rule without a runtime dependency.
const rule = fs.readFileSync(path.join(repo, 'src/VisualPhysicsConfig.ts'), 'utf8');
const checker = path.join(repo, 'packages/create-maverick/lib/project-physics.cjs');
const compiled = '// Generated from src/VisualPhysicsConfig.ts by sync-headless.mjs\n' +
  ts.transpileModule(rule, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS,
    newLine: ts.NewLineKind.LineFeed } }).outputText;
if (write) fs.writeFileSync(checker, compiled);
else assert.equal(fs.readFileSync(checker,'utf8').replaceAll('\r\n','\n'), compiled, 'Stale physics validator');

// Compare only the offline tools that the CLI installs into a game.
for (const example of ['management', 'circus', 'kungfu']) {
  const root = path.join(repo, 'examples', example);
  if (write) installProjectTools(root);
  else for (const name of installProjectTools.files) {
    const target = path.join(root, 'tools', name);
    const source = path.join(repo, 'packages/create-maverick/lib', name);
    const text = file => fs.readFileSync(file, 'utf8').replaceAll('\r\n', '\n');
    assert.equal(text(target), text(source), 'Stale project checker ' + target);
  }
}
