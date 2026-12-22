import installProjectTools from '../../packages/create-maverick/lib/install-project-tools.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const pilot = process.argv[2];
if (!['circus', 'kungfu'].includes(pilot)) throw new Error('Pass circus or kungfu.');
const root = path.resolve('examples', pilot);
const require = createRequire(import.meta.url);
const { applyOperation, planUpgrade, validate } = require('../../packages/create-maverick/lib/project.cjs');
const gamePath = pilot === 'circus' ? 'src/game/CircusGame.js' : 'src/game/KungFuGame.ts';
const original = fs.readFileSync(path.join(root, gamePath));
const startingVersion = validate(root).index.schemaVersion;
const upgrades = [];
while (validate(root).index.schemaVersion < 5) {
  const plan = planUpgrade(root, 'title');
  if (plan.index.schemaVersion === 2) assert.deepEqual(plan.writes, [], 'Custom startup code must remain untouched.');
  applyOperation(root, plan, { upgrade: true });
  upgrades.push(plan.index.schemaVersion);
}
assert.deepEqual(fs.readFileSync(path.join(root, gamePath)), original);
installProjectTools(root);
assert.equal(validate(root).index.schemaVersion, 5);
console.log(JSON.stringify({ pilot, root, startingVersion, upgrades, preserved: gamePath }, null, 2));
