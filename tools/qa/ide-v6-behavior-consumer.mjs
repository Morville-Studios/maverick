import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const root = path.join(repo, '.artifacts', `behavior-v6-qa-${process.pid}`);
if (fs.existsSync(root)) throw new Error(`Fixture already exists: ${root}`);
const require = createRequire(import.meta.url);
const { validate, revision, planUpgrade, applyOperation } = require('../../packages/create-maverick/lib/project.cjs');
execFileSync(process.execPath, [path.join(repo, 'packages/create-maverick/bin/create-maverick.js'), root, '--project-id', 'behavior-v6-qa', '--template', 'blank'], { cwd: repo });
applyOperation(root, planUpgrade(root), { upgrade: true });
applyOperation(root, planUpgrade(root), { upgrade: true });
const relative = 'src/content/behaviors/score.behavior.json';
const index = structuredClone(validate(root).index);
index.resources.push({ kind: 'behavior', id: 'score', data: relative, format: 'maverick-behavior-v1' });
index.resources.find(item => item.kind === 'scene' && item.id === 'starter').behaviorIds = ['score'];
const program = {
  schemaVersion: 1, id: 'score',
  variables: [{ id: 'score', type: 'number', initial: 0, scope: 'save' }],
  requiredExtensions: [{ id: 'award-bonus', parameters: { amount: 'number' } }],
  rules: [{ id: 'on-bonus', event: { kind: 'signal', id: 'bonus' }, conditions: [], actions: [
    { kind: 'extension', id: 'award-bonus', args: { amount: 5 } },
  ] }],
};
applyOperation(root, { schemaVersion: 2, expectedRevision: revision(root), expectedFiles: { [relative]: null }, index,
  writes: [{ path: relative, contentBase64: Buffer.from(JSON.stringify(program, null, 2) + '\n').toString('base64') }], deletes: [] });
const gamePath = path.join(root, 'src/game/MyGame.ts');
const source = fs.readFileSync(gamePath, 'utf8');
if (!source.includes('registerProject(this);')) throw new Error('Starter registration call changed');
fs.writeFileSync(gamePath, source.replace('registerProject(this);', `registerProject(this, {
      'award-bonus': { parameters: { amount: 'number' }, run(context, args) {
        context.set('score', (context.get('score') as number) + (args.amount as number));
      } },
    });`));
validate(root);
console.log(root);
