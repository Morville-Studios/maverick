'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const { fail } = require('./project-data.cjs');
const { renderGenerated } = require('./project-generation.cjs');
const { ROOTS, INDEX, GENERATED, lstatIfExists, assertNoSymlinkSegments } = require('./project-paths.cjs');
const { validateIndex } = require('./project-validation.cjs');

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

function isAuthoredCodePath(relative) {
  return /^src\/main\.[cm]?[jt]s$/.test(relative) ||
    /^src\/(?:game|content\/systems)\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.[cm]?[jt]s$/.test(relative);
}

function isUpgradeAuxiliaryPath(relative) {
  return relative === 'src/game/MyGame.ts' || relative === 'src/maverick-assets.d.ts';
}

function resolveOperationPath(root, relative, migration, codePaths = false) {
  if (codePaths && isAuthoredCodePath(relative)) {
    const absolute = path.resolve(root, relative);
    if (!absolute.startsWith(path.resolve(root) + path.sep)) fail(`Code path escapes project: ${relative}`);
    assertNoSymlinkSegments(root, relative, 'code');
    return absolute;
  }
  if (!migration || (typeof relative === 'string' && relative.startsWith('src/content/'))) return resolveWrite(root, relative);
  if (typeof relative !== 'string' || relative.includes('\\') || path.posix.normalize(relative) !== relative || relative.startsWith('../') || relative.startsWith('/')) fail(`Invalid migration path: ${String(relative)}`);
  if (!/^(assets\/|public\/assets\/|content\/|src\/(?:scene|scenes|objects|spritesheets|animations|audio|fonts|ui|systems)\/|src\/main\.(?:js|ts)$|src\/maverick-assets\.d\.ts$|src\/game\/|index\.html$)/.test(relative)) fail(`Migration path is outside allowed legacy roots: ${relative}`);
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
    const target = relative === INDEX || relative === GENERATED ? path.join(root, relative) : resolveOperationPath(root, relative, Boolean(manifest.migration), Boolean(manifest.codePaths));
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
    const upgrade = options.upgrade === true;
    if (!migration) validate(root);
    else if (fs.existsSync(path.join(root, INDEX))) fail('Migration requires a legacy project without maverick.project.json');
    if (!bundle || ![1, 2].includes(bundle.schemaVersion) || !bundle.index || !Array.isArray(bundle.writes) || !Array.isArray(bundle.deletes)) fail('Invalid operation bundle');
    const codePaths = bundle.codePaths === true;
    if (bundle.codePaths !== undefined && (!codePaths || bundle.schemaVersion !== 2 || migration || upgrade)) fail('Code operations require a version 2 checked bundle');
    if (!migration && (typeof bundle.expectedRevision !== 'string' || bundle.expectedRevision !== revision(root))) fail('Project index changed; rebase operation bundle');
    if (!migration) {
      const currentVersion = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8')).schemaVersion;
      if (upgrade) {
        if (bundle.index.schemaVersion !== currentVersion + 1 || currentVersion < 1 || currentVersion > 5) fail('Upgrade requires one indexed project schema step from v1 through v6');
      } else if (bundle.index.schemaVersion !== currentVersion) fail('Project schema change requires upgrade:project preview and apply');
    }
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
      resolveOperationPath(root, write.path, migration || (upgrade && isUpgradeAuxiliaryPath(write.path)), codePaths);
      if ((!migration && writes.has(write.path)) || typeof write.contentBase64 !== 'string') fail(`Duplicate or invalid write: ${write.path}`);
      writes.set(write.path, Buffer.from(write.contentBase64, 'base64'));
    }
    for (const relative of bundle.deletes) {
      if (codePaths && isAuthoredCodePath(relative)) fail(`Code operation cannot delete ${relative}`);
      resolveOperationPath(root, relative, migration);
      if (removed.has(relative) || writes.has(relative)) fail(`Duplicate or conflicting delete: ${relative}`);
      removed.add(relative);
    }
    if (bundle.schemaVersion === 2) {
      if (!bundle.expectedFiles || typeof bundle.expectedFiles !== 'object' || Array.isArray(bundle.expectedFiles)) fail('Version 2 operation bundle requires expectedFiles');
      for (const relative of new Set([...writes.keys(), ...removed, ...Object.keys(bundle.expectedFiles)])) {
        const target = resolveOperationPath(root, relative, migration || (upgrade && isUpgradeAuxiliaryPath(relative)), codePaths);
        if (!Object.hasOwn(bundle.expectedFiles, relative)) fail(`Missing file precondition: ${relative}`);
        const expected = bundle.expectedFiles[relative];
        if (expected !== null && (typeof expected !== 'string' || !/^[a-f0-9]{64}$/.test(expected))) fail(`Invalid file precondition: ${relative}`);
        const current = fs.existsSync(target) ? crypto.createHash('sha256').update(fs.readFileSync(target)).digest('hex') : null;
        if (current !== expected) fail(`Project file changed; rebase operation bundle: ${relative}`);
      }
    }
    const candidate = validateIndex(root, bundle.index, { skipGenerated: true, staged: new Set(writes.keys()), contents: writes, removed, skipScan: true });
    for (const relative of writes.keys()) {
      if (relative.startsWith('src/content/') && !(codePaths && isAuthoredCodePath(relative)) && !bundle.index.resources.some(item => ['script', 'data', 'asset'].some(field => item[field] === relative))) fail(`Unindexed operation write: ${relative}`);
    }
    const generated = Buffer.from(candidate.generated);
    const indexBytes = Buffer.from(JSON.stringify(bundle.index, null, 2) + '\n');
    const paths = [...new Set([...writes.keys(), ...removed, GENERATED]), INDEX];
    const journal = path.join(root, '.maverick-transaction');
    if (fs.existsSync(journal)) fail('Unrecovered project journal exists');
    fs.mkdirSync(journal);
    const existed = paths.map((relative, i) => {
      const target = relative === INDEX ? path.join(root, INDEX) : relative === GENERATED ? path.join(root, GENERATED) : resolveOperationPath(root, relative, migration || (upgrade && isUpgradeAuxiliaryPath(relative)), codePaths);
      const found = fs.existsSync(target);
      if (found) fs.copyFileSync(target, path.join(journal, `backup-${i}`));
      return found;
    });
    const contents = paths.map(relative => relative === INDEX ? indexBytes : relative === GENERATED ? generated : writes.get(relative));
    contents.forEach((data, i) => { if (data) fs.writeFileSync(path.join(journal, `stage-${i}`), data); });
    const hashes = contents.map(data => data ? crypto.createHash('sha256').update(data).digest('hex') : null);
    fs.writeFileSync(path.join(journal, 'manifest.json'), JSON.stringify({ paths, existed, migration: migration || upgrade, codePaths, hashes }));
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

function planUpgrade(root, startupSceneId) {
  const { index } = validate(root);
  if (index.schemaVersion === 5) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('Existing startup scene is preserved during v5 to v6 upgrade');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 6 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 4) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v4 to v5 upgrade preserves the current startup scene');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 5 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 3) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v3 to v4 upgrade preserves the current startup scene');
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: {},
      index: { ...index, schemaVersion: 4 }, writes: [], deletes: [] };
  }
  if (index.schemaVersion === 2) {
    if (startupSceneId !== undefined && startupSceneId !== index.startupSceneId) fail('v2 to v3 upgrade preserves the current startup scene');
    const declaration = 'src/maverick-assets.d.ts';
    const needsUrlTypes = !fs.existsSync(path.join(root, 'src/vite-env.d.ts')) && !fs.existsSync(path.join(root, declaration));
    return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: needsUrlTypes ? { [declaration]: null } : {},
      index: { ...index, schemaVersion: 3 }, writes: needsUrlTypes ? [{ path: declaration,
        contentBase64: Buffer.from("declare module '*?url' {\n  const url: string;\n  export default url;\n}\n").toString('base64') }] : [], deletes: [] };
  }
  if (index.schemaVersion !== 1) fail('Upgrade requires indexed project schema v1 through v5');
  const scenes = index.resources.filter(item => item.kind === 'scene');
  const startup = startupSceneId ?? scenes[0]?.id;
  if (!scenes.some(item => item.id === startup)) fail(`Unknown startup scene: ${String(startup)}`);
  const gamePath = 'src/game/MyGame.ts';
  const source = fs.existsSync(path.join(root, gamePath)) ? fs.readFileSync(path.join(root, gamePath), 'utf8') : null;
  const oldImport = "import { registerProject } from '../generated/registerProject';";
  const oldCall = `this.Scenes.switchTo('${startup}', this);`;
  const knownStarter = `import { Game } from '@morvillestudios/maverick';\n${oldImport}\n\nexport class MyGame extends Game {\n  constructor() {\n    super({ name: 'MyGame', viewport: { width: 640, height: 360, bgColor: '#0f172a' } });\n  }\n\n  onReady(): void {\n    registerProject(this);\n    ${oldCall}\n  }\n\n  onDisengaged(): void {}\n}\n`;
  const knownStarterWithInput = knownStarter.replace(`${oldImport}\n`, `${oldImport}\nimport { configureInput } from './InputPreset';\n`)
    .replace('    registerProject(this);', '    configureInput(this);\n    registerProject(this);');
  const next = { ...index, schemaVersion: 2, startupSceneId: startup,
    resources: index.resources.map(item => item.kind === 'object' ? { ...item, factory: false } : item) };
  const accessibleStarter = knownStarterWithInput.replace("bgColor: '#0f172a' } });", "bgColor: '#0f172a' }, accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });");
  const rewriteStarter = [knownStarter, knownStarterWithInput, accessibleStarter].includes(source?.replace(/\r\n/g, '\n').replace("from 'maverick'", "from '@morvillestudios/maverick'"));
  const expectedFiles = rewriteStarter ? { [gamePath]: crypto.createHash('sha256').update(source).digest('hex') } : {};
  const writes = rewriteStarter ? [{ path: gamePath, contentBase64: Buffer.from(source.replace(oldImport, "import { getStartupSceneId, registerProject } from '../generated/registerProject';")
    .replace(oldCall, 'this.Scenes.switchTo(getStartupSceneId(), this);')).toString('base64') }] : [];
  return { schemaVersion: 2, expectedRevision: revision(root), expectedFiles, index: next,
    writes, deletes: [] };
}

function diagnosticEntry(index, stage, output) {
  const message = String(output ?? '').trim();
  const typeError = message.match(/(?:^|\n)([^\r\n()]+\.tsx?)\((\d+),(\d+)\): error (TS\d+): ([^\r\n]+)/);
  const resourceTag = message.match(/\b(scene|object|spritesheet|animation|sound|font|ui|map|behavior):([a-z][a-z0-9-]*)\b/);
  const sourcePath = typeError?.[1]?.trim().replace(/\\/g, '/') ??
    message.replace(/\\/g, '/').match(/\bsrc\/(?:content|game|generated)\/[A-Za-z0-9_./-]+|\bsrc\/main\.[cm]?[jt]sx?/)?.[0];
  const resource = index?.resources?.find(item => resourceTag ? item.kind === resourceTag[1] && item.id === resourceTag[2]
    : sourcePath !== undefined && [item.data, item.script, item.asset].includes(sourcePath));
  const pathHint = sourcePath ?? (resource ? resource.data ?? resource.script ?? resource.asset : stage === 'validation' ? 'maverick.project.json' : 'package.json');
  const lines = message.split(/\r?\n/).map(line => line.replace(/\x1b\[[0-9;]*m/g, '').trim()).filter(Boolean);
  const buildMessage = lines.find(line => /Could not resolve|Failed to resolve|Cannot find module/i.test(line)) ??
    lines.find(line => /\berror\b/i.test(line) && !line.startsWith('at ')) ??
    lines.findLast(line => !line.startsWith('at ')) ?? 'Unknown project error';
  return { stage, resourceId: resource ? `${resource.kind}:${resource.id}` : `project:${index?.projectId ?? 'unknown'}`,
    path: pathHint, ...(typeError ? { line: Number(typeError[2]), column: Number(typeError[3]), code: typeError[4] } : {}),
    message: typeError ? typeError[5] : buildMessage };
}

/** Runs the generated project's actual check/type/build path and persists path-tagged failures for Code Studio. */
function diagnoseProject(root) {
  let index = null;
  try { index = JSON.parse(fs.readFileSync(path.join(root, INDEX), 'utf8')); } catch {}
  const report = { schemaVersion: 1, projectId: index?.projectId ?? null, checkedAt: new Date().toISOString(), entries: [] };
  try { validate(root); }
  catch (error) { report.entries.push(diagnosticEntry(index, 'validation', error.message)); }
  if (!report.entries.length) {
    const cli = process.env.npm_execpath;
    if (!cli?.endsWith('.js')) report.entries.push(diagnosticEntry(index, 'build', 'Run diagnose:project through npm so the project build toolchain is available.'));
    else {
      try { execFileSync(process.execPath, [cli, 'run', 'build'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); }
      catch (error) {
        const output = `${error.stdout ?? ''}\n${error.stderr ?? ''}`;
        const lines = output.split(/\r?\n/).filter(line => /\.tsx?\(\d+,\d+\): error TS\d+:/.test(line));
        if (lines.length) report.entries.push(...lines.map(line => diagnosticEntry(index, 'typecheck', line)));
        else report.entries.push(diagnosticEntry(index, 'build', output || error.message));
      }
    }
  }
  const reportPath = path.join(root, '.artifacts', 'diagnostics.json');
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + '\n');
  return { path: reportPath, report };
}

function run(argv = process.argv.slice(2), root = process.cwd()) {
  const command = argv[0];
  if (command === 'check') {
    if (fs.existsSync(path.join(root, '.maverick-transaction'))) fail('Incomplete project transaction; run npm run recover:project');
    validate(root);
    process.stdout.write('Managed project check passed.\n');
  } else if (command === 'diagnose') {
    const result = diagnoseProject(root);
    for (const entry of result.report.entries) console.error(`${entry.stage}: ${entry.resourceId} ${entry.path}${entry.line ? `:${entry.line}:${entry.column}` : ''}: ${entry.message}`);
    process.stdout.write(`Wrote ${path.relative(root, result.path).replace(/\\/g, '/')} (${result.report.entries.length} diagnostic entries).\n`);
    if (result.report.entries.length) process.exitCode = 1;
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
  } else if (command === 'upgrade') {
    const mode = argv[1];
    if (!['preview', 'apply'].includes(mode)) fail('Usage: node tools/project.cjs upgrade preview|apply [expected-revision] [startup-scene-id]');
    const expectedRevision = mode === 'apply' ? argv[2] : undefined;
    const startupSceneId = mode === 'apply' ? argv[3] : argv[2];
    const bundle = planUpgrade(root, startupSceneId);
    if (mode === 'preview') process.stdout.write(bundle.index.schemaVersion === 6
      ? `Upgrade preview: index v5 -> v6; preserves startup scene ${bundle.index.startupSceneId}; enables managed visual behaviors. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 5
      ? `Upgrade preview: index v4 -> v5; preserves startup scene ${bundle.index.startupSceneId}; enables elevated maps and object footprints. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 4
      ? `Upgrade preview: index v3 -> v4; preserves startup scene ${bundle.index.startupSceneId}; enables managed UI layouts. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : bundle.index.schemaVersion === 3
      ? `Upgrade preview: index v2 -> v3; preserves startup scene ${bundle.index.startupSceneId}; regenerates project registration. Revision: ${bundle.expectedRevision}. No files changed.\n`
      : `Upgrade preview: startup scene ${bundle.index.startupSceneId}; ${bundle.writes.length ? 'rewrites the known starter src/game/MyGame.ts' : 'preserves customized or code-owned game startup; verify its scene switch matches this ID'}; index v1 -> v2. Revision: ${bundle.expectedRevision}. No files changed.\n`);
    else {
      if (!expectedRevision || expectedRevision !== bundle.expectedRevision) fail('Project index changed since upgrade preview; preview again');
      process.stdout.write(applyOperation(root, bundle, { upgrade: true }) + '\n');
    }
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
    fail('Usage: node tools/project.cjs check|generate|revision|recover|apply|migrate|upgrade');
  }
}

if (require.main === module) {
  try { run(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = { validate, validateIndex, renderGenerated, revision, recover, applyOperation, planUpgrade, diagnoseProject, diagnosticEntry, run, ROOTS };
