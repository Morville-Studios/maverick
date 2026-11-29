'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOTS = Object.freeze({
  scene: 'scenes', object: 'objects', spritesheet: 'spritesheets',
  animation: 'animations', sound: 'audio', font: 'fonts', ui: 'ui',
});
const LEGACY_ROOTS = Object.freeze([
  'assets', 'public/assets', 'content',
  'src/scene', 'src/scenes', 'src/objects', 'src/spritesheets',
  'src/animations', 'src/audio', 'src/fonts', 'src/ui', 'src/systems',
]);
const TS_RESERVED = new Set([
  'break', 'case', 'catch', 'class', 'const', 'continue', 'debugger', 'delete',
  'do', 'else', 'enum', 'export', 'extends', 'false', 'finally', 'for',
  'function', 'if', 'import', 'in', 'instanceof', 'new', 'null', 'return',
  'super', 'switch', 'this', 'throw', 'true', 'try', 'typeof', 'var',
  'void', 'while', 'with', 'implements', 'interface', 'let', 'package',
  'private', 'protected', 'public', 'static', 'yield', 'await', 'default',
]);
const INDEX = 'maverick.project.json';
const GENERATED = 'src/generated/registerProject.ts';

function fail(message) { throw new Error(message); }
function isValidTsIdentifier(name) {
  return typeof name === 'string' && /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(name) && !TS_RESERVED.has(name);
}
function lstatIfExists(target) {
  try { return fs.lstatSync(target); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
function assertNoSymlinkSegments(root, relative, label) {
  let current = path.resolve(root);
  for (const part of relative.split('/')) {
    if (!part) continue;
    current = path.join(current, part);
    const stat = lstatIfExists(current);
    if (stat && stat.isSymbolicLink()) fail(`${label}: symlink not allowed: ${relative}`);
  }
}
function canonical(root, relative, kind, staged = new Set(), removed = new Set()) {
  if (typeof relative !== 'string' || !relative || relative.includes('\\') || path.posix.isAbsolute(relative)) fail(`${kind}: invalid path ${String(relative)}`);
  const normalized = path.posix.normalize(relative);
  if (normalized !== relative || normalized.startsWith('../') || normalized.includes('/../')) fail(`${kind}: non-canonical path ${relative}`);
  const prefix = `src/content/${ROOTS[kind]}/`;
  if (!relative.startsWith(prefix)) fail(`${kind}: ${relative} must be inside ${prefix}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`${kind}: path escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, kind);
  if (removed.has(relative) || (!staged.has(relative) && !fs.existsSync(absolute))) fail(`${kind}: missing file ${relative}`);
  const realRoot = fs.realpathSync(root);
  if (fs.existsSync(absolute)) {
    const real = fs.realpathSync(absolute);
    if (!real.startsWith(realRoot + path.sep)) fail(`${kind}: symlink escapes project: ${relative}`);
  }
  return absolute;
}

function renderGenerated(index) {
  const scenes = index.resources.filter(item => item.kind === 'scene' && item.script);
  for (const item of scenes) {
    if (!isValidTsIdentifier(item.export)) fail(`scene:${item.id}: invalid export identifier ${String(item.export)}`);
  }
  const imports = scenes.map((item, i) => `import { ${item.export} as Scene${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
  const lines = [
    '// Generated from maverick.project.json. Do not edit.',
    scenes.length > 0 ? "import type { Game, Scene } from 'maverick';" : "import type { Game } from 'maverick';",
    ...imports,
    '',
  ];
  if (scenes.length > 0) {
    lines.push('const ownedScenes = new WeakMap<object, Function>();', '');
  }
  lines.push('export function registerProject(game: Game): void {');
  if (scenes.length > 0) {
    lines.push('  const toAdd: Array<{ scene: Scene; ctor: Function }> = [];');
    scenes.forEach((item, i) => {
      const idLiteral = JSON.stringify(item.id);
      lines.push(`  if (game.Scenes.has(${idLiteral})) {`);
      lines.push(`    if (ownedScenes.get(game.Scenes.get(${idLiteral})) !== Scene${i}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Conflicting scene registration: ${item.id}`)});`);
      lines.push('    }');
      lines.push('  } else {');
      lines.push(`    const scene = new Scene${i}(game.Logger);`);
      lines.push(`    if (scene.Id !== ${idLiteral}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Scene ID mismatch for ${item.id}: `)} + scene.Id);`);
      lines.push('    }');
      lines.push(`    toAdd.push({ scene, ctor: Scene${i} });`);
      lines.push('  }');
    });
    lines.push('  for (const entry of toAdd) {');
    lines.push('    ownedScenes.set(entry.scene, entry.ctor);');
    lines.push('    game.Scenes.add(entry.scene);');
    lines.push('  }');
  }
  lines.push('}', '');
  return lines.join('\n');
}

function validateIndex(root, index, options = {}) {
  if (!index || typeof index !== 'object') fail('Invalid project index');
  if (index.schemaVersion !== 1) fail(`Unsupported project schema ${String(index.schemaVersion)}; use an explicit migration.`);
  if (typeof index.projectId !== 'string' || !/^[a-z][a-z0-9-]*$/.test(index.projectId)) fail('Invalid projectId');
  if (!Array.isArray(index.resources)) fail('resources must be an array');
  const ids = new Set();
  const files = new Set();
  for (const item of index.resources) {
    if (!item || !ROOTS[item.kind]) fail(`Unknown resource kind ${String(item && item.kind)}`);
    if (typeof item.id !== 'string' || !/^[a-z][a-z0-9-]*$/.test(item.id)) fail(`${item.kind}: invalid id ${String(item.id)}`);
    const key = `${item.kind}:${item.id.toLowerCase()}`;
    if (ids.has(key)) fail(`Duplicate resource ID ${key}`);
    ids.add(key);
    if (item.export !== undefined) {
      if (!item.script) fail(`${key}: export requires script`);
      if (!isValidTsIdentifier(item.export)) fail(`${key}: invalid export identifier ${String(item.export)}`);
    }
    if (item.script && item.kind === 'scene' && !item.export) fail(`${key}: scene script requires export`);
    for (const field of ['data', 'script', 'asset']) {
      if (!item[field]) continue;
      canonical(root, item[field], item.kind, options.staged, options.removed);
      const lower = item[field].toLowerCase();
      if (files.has(lower)) fail(`File owned by multiple resources: ${item[field]}`);
      files.add(lower);
    }
    if (!item.data && !item.script && !item.asset) fail(`${key}: no files`);
  }
  const contentRoot = path.join(root, 'src/content');
  function scan(directory) {
    if (!fs.existsSync(directory)) return;
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const absolute = path.join(directory, entry.name);
      const relative = path.relative(root, absolute).replace(/\\/g, '/');
      if (entry.isSymbolicLink() || lstatIfExists(absolute)?.isSymbolicLink()) fail(`Symlink not allowed in src/content: ${relative}`);
      if (entry.isDirectory()) scan(absolute);
      else {
        if (!options.removed?.has(relative) && !files.has(relative.toLowerCase()) && !relative.startsWith('src/content/systems/')) fail(`Unindexed or misplaced resource file: ${relative}`);
      }
    }
  }
  if (!options.skipScan) {
    assertNoSymlinkSegments(root, 'src/content', 'content');
    scan(contentRoot);
  }
  if (!options.skipScan) {
    function hasFile(directory) {
      if (!fs.existsSync(directory)) return false;
      return fs.readdirSync(directory, { withFileTypes: true }).some(entry => entry.isDirectory() ? hasFile(path.join(directory, entry.name)) : true);
    }
    for (const oldRoot of LEGACY_ROOTS) {
      const directory = path.join(root, oldRoot);
      if (hasFile(directory)) fail(`Legacy authoring root remains: ${oldRoot}`);
    }
  }
  const generated = renderGenerated(index);
  if (!options.skipGenerated) {
    assertNoSymlinkSegments(root, GENERATED, 'generated');
    const generatedPath = path.join(root, GENERATED);
    if (!fs.existsSync(generatedPath) || fs.readFileSync(generatedPath, 'utf8') !== generated) fail(`${GENERATED} is stale; run npm run generate:project`);
  }
  return { index, generated };
}

function validate(root, options = {}) {
  assertNoSymlinkSegments(root, INDEX, 'index');
  const index = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8'));
  return validateIndex(root, index, { ...options, staged: new Set(), removed: new Set() });
}

function revision(root) {
  assertNoSymlinkSegments(root, INDEX, 'index');
  return crypto.createHash('sha256').update(fs.readFileSync(path.join(root, INDEX))).digest('hex');
}

function resolveWrite(root, relative) {
  if (typeof relative !== 'string' || relative.includes('\\') || path.posix.normalize(relative) !== relative || !relative.startsWith('src/content/')) fail(`Invalid operation path: ${String(relative)}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Operation escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, 'operation');
  return absolute;
}

function resolveOperationPath(root, relative, migration) {
  if (!migration || (typeof relative === 'string' && relative.startsWith('src/content/'))) return resolveWrite(root, relative);
  if (typeof relative !== 'string' || relative.includes('\\') || path.posix.normalize(relative) !== relative || relative.startsWith('../') || relative.startsWith('/')) fail(`Invalid migration path: ${String(relative)}`);
  if (!/^(assets\/|public\/assets\/|content\/|src\/(?:scene|scenes|objects|spritesheets|animations|audio|fonts|ui|systems)\/|src\/main\.(?:js|ts)$|src\/game\/|index\.html$)/.test(relative)) fail(`Migration path is outside allowed legacy roots: ${relative}`);
  const absolute = path.resolve(root, relative);
  if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Migration escapes project: ${relative}`);
  assertNoSymlinkSegments(root, relative, 'migration');
  return absolute;
}

function recover(root) {
  const journal = path.join(root, '.maverick-transaction');
  const manifestPath = path.join(journal, 'manifest.json');
  const journalStat = lstatIfExists(journal);
  if (!journalStat) return false;
  if (journalStat.isSymbolicLink()) fail('Invalid recovery journal: .maverick-transaction is a symlink');
  const manifestStat = lstatIfExists(manifestPath);
  if (!manifestStat) { fs.rmSync(journal, { recursive: true }); return true; }
  if (manifestStat.isSymbolicLink()) fail('Invalid recovery journal: manifest.json is a symlink');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest.paths) || !Array.isArray(manifest.existed) || manifest.existed.length !== manifest.paths.length || manifest.paths.at(-1) !== INDEX) fail('Invalid recovery journal; inspect .maverick-transaction manually');
  for (let i = 0; i < manifest.paths.length; i++) {
    const relative = manifest.paths[i];
    if (typeof relative !== 'string') fail('Invalid recovery journal; path must be a string');
    assertNoSymlinkSegments(root, relative, 'recover');
    const target = relative === INDEX || relative === GENERATED ? path.join(root, relative) : resolveOperationPath(root, relative, Boolean(manifest.migration));
    const backup = path.join(journal, `backup-${i}`);
    if (manifest.existed[i]) {
      const backupStat = lstatIfExists(backup);
      if (!backupStat || backupStat.isSymbolicLink()) fail(`Recovery backup missing or symlink for ${relative}`);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.copyFileSync(backup, target);
    } else if (fs.existsSync(target)) fs.unlinkSync(target);
  }
  if (fs.existsSync(path.join(root, INDEX))) validate(root);
  fs.rmSync(journal, { recursive: true });
  return true;
}

function withLock(root, callback) {
  const lock = path.join(root, '.maverick-lock');
  try { fs.mkdirSync(lock); }
  catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const ownerPath = path.join(lock, 'pid');
    let pid = Number.NaN;
    try { pid = Number(fs.readFileSync(ownerPath, 'utf8')); } catch {}
    if (!Number.isInteger(pid) || pid <= 0) fail('Project lock has no owner PID; retry after the writer exits');
    try { process.kill(pid, 0); fail(`Project locked by process ${pid}`); }
    catch (checkError) { if (checkError.code !== 'ESRCH') throw checkError; }
    fs.rmSync(lock, { recursive: true });
    fs.mkdirSync(lock);
  }
  fs.writeFileSync(path.join(lock, 'pid'), String(process.pid));
  try { return callback(); }
  finally { fs.rmSync(lock, { recursive: true }); }
}

function applyOperation(root, bundle, options = {}) {
  return withLock(root, () => {
    recover(root);
    const migration = options.migration === true;
    if (!migration) validate(root);
    else if (fs.existsSync(path.join(root, INDEX))) fail('Migration requires a legacy project without maverick.project.json');
    if (!bundle || bundle.schemaVersion !== 1 || !bundle.index || !Array.isArray(bundle.writes) || !Array.isArray(bundle.deletes)) fail('Invalid operation bundle');
    if (!migration && (typeof bundle.expectedRevision !== 'string' || bundle.expectedRevision !== revision(root))) fail('Project index changed; rebase operation bundle');
    if (migration && bundle.expectedRevision !== null) fail('Legacy migration expectedRevision must be null');
    const writes = new Map();
    const removed = new Set();
    if (migration) {
      if (!Array.isArray(bundle.moves)) fail('Migration moves must be an array');
      for (const move of bundle.moves) {
        const from = resolveOperationPath(root, move.from, true);
        const target = resolveWrite(root, move.to);
        if (!fs.existsSync(from) || fs.existsSync(target) || writes.has(move.to) || removed.has(move.from)) fail(`Invalid migration move ${move.from} -> ${move.to}`);
        writes.set(move.to, fs.readFileSync(from));
        removed.add(move.from);
      }
    }
    for (const write of bundle.writes) {
      resolveOperationPath(root, write.path, migration);
      if ((!migration && writes.has(write.path)) || typeof write.contentBase64 !== 'string') fail(`Duplicate or invalid write: ${write.path}`);
      writes.set(write.path, Buffer.from(write.contentBase64, 'base64'));
    }
    for (const relative of bundle.deletes) {
      resolveOperationPath(root, relative, migration);
      if (removed.has(relative) || writes.has(relative)) fail(`Duplicate or conflicting delete: ${relative}`);
      removed.add(relative);
    }
    const candidate = validateIndex(root, bundle.index, { skipGenerated: true, staged: new Set(writes.keys()), removed, skipScan: true });
    for (const relative of writes.keys()) {
      if (relative.startsWith('src/content/') && !bundle.index.resources.some(item => ['script', 'data', 'asset'].some(field => item[field] === relative))) fail(`Unindexed operation write: ${relative}`);
    }
    const generated = Buffer.from(candidate.generated);
    const indexBytes = Buffer.from(JSON.stringify(bundle.index, null, 2) + '\n');
    const paths = [...new Set([...writes.keys(), ...removed, GENERATED]), INDEX];
    const journal = path.join(root, '.maverick-transaction');
    if (fs.existsSync(journal)) fail('Unrecovered project journal exists');
    fs.mkdirSync(journal);
    const existed = paths.map((relative, i) => {
      const target = relative === INDEX ? path.join(root, INDEX) : relative === GENERATED ? path.join(root, GENERATED) : resolveOperationPath(root, relative, migration);
      const found = fs.existsSync(target);
      if (found) fs.copyFileSync(target, path.join(journal, `backup-${i}`));
      return found;
    });
    const contents = paths.map(relative => relative === INDEX ? indexBytes : relative === GENERATED ? generated : writes.get(relative));
    contents.forEach((data, i) => { if (data) fs.writeFileSync(path.join(journal, `stage-${i}`), data); });
    const hashes = contents.map(data => data ? crypto.createHash('sha256').update(data).digest('hex') : null);
    fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({ paths, existed, migration, hashes }));
    try {
      for (let i = 0; i < paths.length; i++) {
        const relative = paths[i];
        const target = relative === INDEX ? path.join(root, INDEX) : path.join(root, relative);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        if (contents[i]) {
          const staged = path.join(journal, `stage-${i}`);
          try { fs.renameSync(staged, target); }
          catch (error) {
            if (!['UNKNOWN', 'EPERM', 'EACCES', 'EXDEV'].includes(error.code)) throw error;
            fs.copyFileSync(staged, target);
            fs.unlinkSync(staged);
          }
        }
        else if (fs.existsSync(target)) fs.unlinkSync(target);
      }
      validate(root);
      fs.rmSync(journal, { recursive: true });
    } catch (error) { recover(root); throw error; }
    return revision(root);
  });
}

function run(argv = process.argv.slice(2), root = process.cwd()) {
  const command = argv[0];
  if (command === 'check') {
    if (fs.existsSync(path.join(root, '.maverick-transaction'))) fail('Incomplete project transaction; run npm run recover:project');
    validate(root);
    process.stdout.write('Managed project check passed.\n');
  } else if (command === 'generate') {
    const { generated } = validate(root, { skipGenerated: true });
    const target = path.join(root, GENERATED);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, generated);
    process.stdout.write(`Generated ${GENERATED}.\n`);
  } else if (command === 'revision') {
    process.stdout.write(revision(root) + '\n');
  } else if (command === 'recover') {
    withLock(root, () => recover(root));
    process.stdout.write('Project recovery complete.\n');
  } else if (command === 'apply') {
    const bundlePath = argv[1];
    if (!bundlePath) fail('Usage: node tools/project.cjs apply <operation-bundle.json>');
    const bundle = JSON.parse(fs.readFileSync(path.resolve(bundlePath), 'utf8'));
    process.stdout.write(applyOperation(root, bundle) + '\n');
  } else if (command === 'migrate') {
    const mode = argv[1];
    const planPath = argv[2];
    if (!['preview', 'apply'].includes(mode) || !planPath) fail('Usage: node tools/project.cjs migrate preview|apply <plan.json>');
    const bundle = JSON.parse(fs.readFileSync(path.resolve(planPath), 'utf8'));
    if (mode === 'preview') {
      if (fs.existsSync(path.join(root, INDEX))) fail('Project already has an index');
      if (!Array.isArray(bundle.moves) || !Array.isArray(bundle.writes) || !Array.isArray(bundle.deletes)) fail('Invalid migration plan');
      for (const move of bundle.moves) {
        const source = resolveOperationPath(root, move.from, true);
        const target = resolveWrite(root, move.to);
        if (!fs.existsSync(source)) fail(`Missing migration source: ${move.from}`);
        if (fs.existsSync(target)) fail(`Migration target already exists: ${move.to}`);
      }
      const staged = new Set([...bundle.moves.map(move => move.to), ...bundle.writes.map(write => write.path)]);
      validateIndex(root, bundle.index, { skipGenerated: true, skipScan: true, staged, removed: new Set(bundle.deletes) });
      process.stdout.write(`Migration preview: ${bundle.moves.length} moves, ${bundle.writes.length} writes, ${bundle.deletes.length} deletes. No files changed.\n`);
    } else process.stdout.write(applyOperation(root, bundle, { migration: true }) + '\n');
  } else {
    fail('Usage: node tools/project.cjs check|generate|revision|recover|apply|migrate');
  }
}

if (require.main === module) {
  try { run(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = { validate, validateIndex, renderGenerated, revision, recover, applyOperation, run, ROOTS };
