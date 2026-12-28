import test from 'node:test';
import assert from 'node:assert/strict';
import { openSaveSession } from '../src/PersistenceAndAssets';

const validate = (value:unknown): value is number => Number.isSafeInteger(value);

test('invalid save policies are rejected before storage access', async () => {
  await assert.rejects(openSaveSession(' ',1,{validate}),RangeError);
  await assert.rejects(openSaveSession('game',1,{validate,manual:['A','A']}),RangeError);
});

test('sessions cannot silently fall back to uncoordinated saves', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
  try {
    Object.defineProperty(globalThis,'indexedDB',{configurable:true,get(){ throw Error('denied'); }});
    assert.deepEqual(await openSaveSession('game',1,{validate}),{ok:false,reason:'storage'});
  } finally {
    if (previous) Object.defineProperty(globalThis,'indexedDB',previous);
    else Reflect.deleteProperty(globalThis,'indexedDB');
  }
});
