import { sceneEditorFiles } from './editor-files.mjs';
import ts from 'typescript';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const artifacts = path.join(repo, '.artifacts');
// The offline project checker runs before npm install. Compile the engine rule without a runtime dependency.
const rule = fs.readFileSync(path.join(repo, 'src/VisualPhysicsConfig.ts'), 'utf8');
const checker = path.join(repo, 'packages/create-maverick/lib/project-physics.cjs');
const compiled = '// Generated from src/VisualPhysicsConfig.ts by sync-project-wizard-template.mjs\n' +
  ts.transpileModule(rule, { compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS,
    newLine: ts.NewLineKind.LineFeed } }).outputText;
if (process.argv.includes('--write')) fs.writeFileSync(checker, compiled);
else assert.equal(fs.readFileSync(checker,'utf8').replaceAll('\r\n','\n'), compiled, 'Stale physics validator');
const sharedEditorFiles = [...sceneEditorFiles, 'behavior-studio.js', 'behavior-timeline.mjs'];
for (const dir of ['docs/tutorial/editor', 'examples/management/tools/editor', 'packages/create-maverick/template/tools/editor']) {
  for (const name of sharedEditorFiles) {
    // Management has its own Play adapter for its older debugger and launch flow.
    if (dir.startsWith('examples/') && name === 'editor-play.mjs') continue;
    let source = fs.readFileSync(path.join(repo, 'tools/editor', name), 'utf8');
    if (!dir.startsWith('docs/')) source = source.replace("from './maverick.esm.js'", "from '@morvillestudios/maverick'");
    const target = path.join(repo, dir, name);
    if (process.argv.includes('--write')) fs.writeFileSync(target, source);
    else assert.equal(fs.readFileSync(target, 'utf8'), source, 'Stale editor file ' + target);
  }
}
const destinations = [
  path.join(repo, 'tools/editor/new-project-template.json'),
  path.join(repo, 'packages/create-maverick/template/tools/editor/new-project-template.json'),
  path.join(repo, 'docs/tutorial/editor/new-project-template.json'),
  path.join(repo, 'examples/management/tools/editor/new-project-template.json'),
];
for (const file of ['new-project.html','new-project.js','project-wizard-files.mjs']) {
  const source = fs.readFileSync(path.join(repo,'tools/editor',file),'utf8');
  const target = path.join(repo,'examples/management/tools/editor',file);
  if (process.argv.includes('--write')) fs.writeFileSync(target, source);
  else assert.equal(fs.readFileSync(target,'utf8'),source,'Stale Management wizard '+file);
}
fs.mkdirSync(artifacts, { recursive: true });
const root = path.join(fs.mkdtempSync(path.join(artifacts, 'wizard-sync-')), 'wizard-template');
execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'wizard-template'], { cwd: repo, stdio: 'pipe' });
// Standalone examples need the same offline checker as a fresh project.
const checkerFiles = fs.readdirSync(path.join(root, 'tools')).filter(name => /^project(?:-.*)?\.cjs$/.test(name));
for (const example of ['management', 'circus', 'kungfu']) {
  for (const name of checkerFiles) {
    const source = fs.readFileSync(path.join(root, 'tools', name), 'utf8');
    const target = path.join(repo, 'examples', example, 'tools', name);
    if (process.argv.includes('--write')) fs.writeFileSync(target, source);
    else assert.equal(fs.readFileSync(target, 'utf8'), source, 'Stale project checker ' + target);
  }
}
const files = [], directories = [];
const binary = relative => /\.(?:png|wav)$/.test(relative);
function walk(dir, relative = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const next = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) { directories.push(next); walk(path.join(dir, entry.name), next); }
    else if (next !== 'tools/editor/new-project-template.json') {
      const bytes = fs.readFileSync(path.join(dir, entry.name));
      files.push(binary(next) ? { path: next, base64: bytes.toString('base64') } : { path: next, text: bytes.toString('utf8') });
    }
  }
}
walk(root);
function listFiles(dir, relative = '', result = new Map()) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const next = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) listFiles(path.join(dir, entry.name), next, result);
    else if (next !== 'tools/editor/new-project-template.json') result.set(next, fs.readFileSync(path.join(dir, entry.name)));
  }
  return result;
}
const base = listFiles(root), variants = {};
for (const template of ['starter', 'blank', 'platformer', 'top-down', 'isometric', 'visual-game']) for (const startupScene of ['starter', 'title']) {
  if (template === 'starter' && startupScene === 'starter') continue;
  const variantRoot = path.join(fs.mkdtempSync(path.join(artifacts, `wizard-${template}-${startupScene}-`)), 'wizard-template');
  execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), variantRoot,
    '--project-id', 'wizard-template', '--template', template, '--startup-scene', startupScene], { cwd: repo, stdio: 'pipe' });
  const variant = listFiles(variantRoot), writes = [];
  for (const [relative, bytes] of variant) if (!base.get(relative)?.equals(bytes)) {
    writes.push(binary(relative) ? { path: relative, base64: bytes.toString('base64') } : { path: relative, text: bytes.toString('utf8') });
  }
  const deletes = [...base.keys()].filter(relative => !variant.has(relative));
  variants[`${template}:${startupScene}`] = { writes: writes.sort((a, b) => a.path.localeCompare(b.path)), deletes: deletes.sort() };
}
const source = JSON.stringify({ schemaVersion: 1, baseName: 'wizard-template', baseId: 'wizard-template', directories, files, variants }, null, 2) + '\n';
if (process.argv.includes('--write')) {
  for (const destination of destinations) { fs.mkdirSync(path.dirname(destination), { recursive: true }); fs.writeFileSync(destination, source); }
  console.log(`Updated ${destinations.length} wizard manifests from the CLI scaffold (${files.length} files).`);
} else if (process.argv.includes('--check')) {
  for (const destination of destinations) assert.equal(fs.readFileSync(destination, 'utf8'), source, `Stale project wizard manifest: ${destination}`);
  console.log(`Project wizard manifest matches CLI scaffold (${files.length} files).`);
} else throw new Error('Use --write or --check.');
