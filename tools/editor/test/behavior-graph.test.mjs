import test from 'node:test';
import assert from 'node:assert/strict';
import { behaviorNodeLabel, moveBehaviorNode } from '../behavior-graph.mjs';

test('graph connection order is the same order the runner executes', () => {
  const program = { rules: [{ conditions: [{ variable: 'a' }, { variable: 'b' }],
    actions: [{ kind: 'emit', signal: 'first' }, { kind: 'emit', signal: 'second' }, { kind: 'emit', signal: 'third' }] }] };
  assert.equal(moveBehaviorNode(program, 0, 'action', 0, 2), true);
  assert.deepEqual(program.rules[0].actions.map(action => action.signal), ['second', 'third', 'first']);
  assert.equal(moveBehaviorNode(program, 0, 'condition', 1, 0), true);
  assert.deepEqual(program.rules[0].conditions.map(condition => condition.variable), ['b', 'a']);
  assert.equal(moveBehaviorNode(program, 0, 'action', 1, 1), false);
  assert.throws(() => moveBehaviorNode(program, 0, 'event', 0, 1), /same kind/);
  assert.throws(() => moveBehaviorNode(program, 0, 'action', -1, 0), /same kind/);
});

test('graph node labels identify parameters and extension ownership', () => {
  assert.equal(behaviorNodeLabel({ kind: 'event', value: { kind: 'timer', id: 'cooldown' } }), 'timer: cooldown');
  assert.equal(behaviorNodeLabel({ kind: 'event', value: { kind: 'contact', left: 'hero', right: 'enemy', phase: 'enter' } }), 'contact: hero ↔ enemy (enter)');
  assert.equal(behaviorNodeLabel({ kind: 'action', value: { kind: 'extension', id: 'award' } }), 'custom: award');
  assert.equal(behaviorNodeLabel({ kind: 'action', value: { kind: 'switch-scene', scene: 'market' } }), 'scene: market');
  assert.equal(behaviorNodeLabel({ kind: 'condition', value: { variable: 'score', operator: 'gte', value: 10 } }), 'score gte 10');
});
