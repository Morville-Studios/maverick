import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.join(repo, '.artifacts', `mixed-v6-qa-${process.pid}`);
if (fs.existsSync(root)) throw new Error(`Fixture already exists: ${root}`);
const require = createRequire(import.meta.url);
const { validate, revision, planUpgrade, applyOperation } = require('../../packages/create-maverick/lib/project.cjs');
execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root,
  '--project-id', 'mixed-v6-qa', '--template', 'blank'], { cwd: repo });
while (validate(root).index.schemaVersion < 6) applyOperation(root, planUpgrade(root), { upgrade: true });
const index = structuredClone(validate(root).index);
const behaviorPath = 'src/content/behaviors/mixed-rules.behavior.json';
index.resources.push({ kind: 'behavior', id: 'mixed-rules', format: 'maverick-behavior-v1', data: behaviorPath });
index.resources.find(item => item.kind === 'scene' && item.id === 'starter').behaviorIds = ['mixed-rules'];
const program = { schemaVersion: 1, id: 'mixed-rules',
  variables: [{ id: 'score', type: 'number', initial: 0, scope: 'scene' }],
  requiredExtensions: [{ id: 'award', parameters: { amount: 'number' } }], rules: [
    { id: 'code-award', event: { kind: 'signal', id: 'code-award' }, conditions: [],
      actions: [{ kind: 'extension', id: 'award', args: { amount: 5 } }] },
  ] };
const applyProgram = data => applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root),
  expectedFiles: { [behaviorPath]: null }, index,
  writes: [{ path: behaviorPath, contentBase64: Buffer.from(JSON.stringify(data, null, 2) + '\n').toString('base64') }], deletes: [] });
const invalid = structuredClone(program);
invalid.rules[0].actions[0].args.amount = 'five';
assert.throws(() => applyProgram(invalid), /invalid extension argument/);
assert.equal(fs.existsSync(path.join(root, behaviorPath)), false);
applyProgram(program);
const gamePath = path.join(root, 'src/game/MyGame.ts');
const gameSource = fs.readFileSync(gamePath, 'utf8');
assert.match(gameSource, /registerProject\(this\);/);
fs.writeFileSync(gamePath, gameSource.replace('registerProject(this);', `registerProject(this, {
      award: { parameters: { amount: 'number' }, run(context, args) {
        context.set('score', Number(context.get('score')) + Number(args.amount));
      } },
    });`));
const scenePath = path.join(root, 'src/content/scenes/StarterScene.ts');
const sceneSource = fs.readFileSync(scenePath, 'utf8');
assert.match(sceneSource, /constructor\(logger: GameLog\)/);
fs.writeFileSync(scenePath, sceneSource.replace("constructor(logger: GameLog) { super(logger, { id: 'starter' }); }", `constructor(logger: GameLog) { super(logger, { id: 'starter' }); }

  onUpdate(game: Game, dt: number): void {
    super.onUpdate(game, dt);
    if (game.Input.isActionJustPressed('confirm')) this.getVisualBehavior('mixed-rules')?.emit('code-award');
  }`)
    .replace("game.Viewport.drawText('Blank Maverick scene', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });", `game.Viewport.drawText('Mixed Maverick scene', { x: 20, y: 30 }, { family: 'sans-serif', size: '20px', color: '#ffffff' });
    game.Viewport.drawText('Score: ' + this.getVisualBehavior('mixed-rules')?.get('score'),
      { x: 20, y: 60 }, { family: 'sans-serif', size: '16px', color: '#ffffff' });`));
validate(root);
const mainPath = path.join(root, 'src/main.ts');
const mainSource = fs.readFileSync(mainPath, 'utf8');
assert.match(mainSource, /if \(root\) new MyGame\(\)\.mount\(root\);/);
fs.writeFileSync(mainPath, mainSource.replace('if (root) new MyGame().mount(root);',
  "if (root) { const game = new MyGame(); (window as unknown as { __qaGame: MyGame }).__qaGame = game; game.mount(root); }"));
console.log(root);
