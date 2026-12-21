import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openBreakpointState } from '../play-breakpoint-state.mjs';

test('scene breakpoints persist per project and synchronize between editors', async () => {
  const oldStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) } });
  const changes = [], first = openBreakpointState('test-project', () => {}), second = openBreakpointState('test-project', value => changes.push(value));
  try {
    first.set('farm');
    for (let i = 0; i < 30 && !changes.length; i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(second.value, 'farm'); assert.deepEqual(changes, ['farm']);
    const reopened = openBreakpointState('test-project', () => {}); assert.equal(reopened.value, 'farm'); reopened.close();
    first.set('farm:draw');
    for (let i = 0; i < 30 && second.value !== 'farm:draw'; i++) await new Promise(resolve => setTimeout(resolve, 10));
    assert.equal(second.value, 'farm:draw');
    assert.throws(() => first.set('farm:other'), /Invalid scene breakpoint/);
    assert.throws(() => first.set('../invalid'), /Invalid scene breakpoint/);
  } finally {
    first.close(); second.close();
    if (oldStorage) Object.defineProperty(globalThis, 'localStorage', oldStorage); else Reflect.deleteProperty(globalThis, 'localStorage');
  }
});
