import test from 'node:test';
import assert from 'node:assert/strict';
import { readGamePreferences } from '../src/GameShell';

function owner(getItem: (key:string) => string | null): Window {
  return { localStorage: { getItem } } as unknown as Window;
}

test('pre-mount shell queries read scoped legacy values and exclude unknown or invalid choices', () => {
  const stored = JSON.stringify({
    scale:.75, backend:'auto', profile:'quality', subtitles:false, uiScale:1.25,
    reducedMotion:true, shading:'anime', shadows:false, brightness:'115', filter:'unknown', master:0
  });
  const view = owner(key => key === 'maverick.graphics.room' ? stored : null);
  assert.deepEqual(readGamePreferences('room',view), {
    renderScale:.75, backend:'auto', profile:'quality', subtitles:false, uiScale:1.25,
    reducedMotion:true, shading:'anime', shadows:false
  });
  assert.equal(readGamePreferences('forest',view),undefined);
});

test('missing, malformed or blocked preferences return no usable settings', () => {
  for (const raw of [null,'{','null','[]','{"scale":"0.8","uiScale":5,"shadows":0}']) {
    assert.equal(readGamePreferences('room',owner(() => raw)),undefined);
  }
  assert.equal(readGamePreferences('room',null),undefined);
  assert.equal(readGamePreferences('room',owner(() => { throw Error('denied'); })),undefined);
  assert.equal(readGamePreferences('',owner(() => '{"scale":1}')),undefined);
});
