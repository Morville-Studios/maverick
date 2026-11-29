'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const ts = require('typescript');
const { validate, revision, applyOperation, recover, renderGenerated } = require('../lib/project.cjs');

function project(t) {
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'maverick-project-'));
  t.after(() => fs.rmSync(temporary, { recursive: true, force: true }));
  const root = path.join(temporary, 'sample-game');
  execFileSync(process.execPath, [path.join(__dirname, '../bin/create-maverick.js'), root]);
  return root;
}

test('generated starter has one indexed source tree and rejects stale registrations', t => {
  const root = project(t);
  const { index } = validate(root);
  assert.equal(index.schemaVersion, 1);
  assert.ok(fs.existsSync(path.join(root, 'src/content/spritesheets/marker.png')));
  assert.equal(fs.existsSync(path.join(root, 'public/assets')), false);
  const generated = path.join(root, 'src/generated/registerProject.ts');
  fs.appendFileSync(generated, '// stale\n');
  assert.throws(() => validate(root), /stale/);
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
  index.resources[1].asset = 'src/content/spritesheets/missing.png';
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /missing file/);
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
  return mod.exports.registerProject;
}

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
  index.schemaVersion = 2;
  fs.writeFileSync(indexPath, JSON.stringify(index));
  assert.throws(() => validate(root), /Unsupported project schema 2/);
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
