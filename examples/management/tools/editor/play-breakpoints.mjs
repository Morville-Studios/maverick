import { highlightTokens } from './code-highlight.mjs';

// Existing update selections remain valid across upgrades and open tabs.
export const breakpointKey = (id, phase) => phase === 'draw' ? id + ':draw' : id;

export function sceneHookLines(source) {
  const code = highlightTokens(source).map(token =>
    token.kind === 'string' || token.kind === 'comment' ? token.text.replace(/[^\n]/g, ' ') : token.text
  ).join('');
  const lines = {};
  for (const match of code.matchAll(/(?:^|[{};])[ \t]*(?:(?:public|protected|override|async)\s+)*on(Update|Draw)\s*\(/gm)) {
    const phase = match[1].toLowerCase();
    const index = match.index + match[0].indexOf('on' + match[1]);
    lines[phase] ??= code.slice(0, index).split('\n').length;
  }
  return lines;
}

/** Pause once after the completed frame containing the first matching scene hook. */
export function attachSceneBreakpoints(game, scenes, shouldBreak, onBreak, onSourceBreak) {
  const restorers = [];
  let pending = null;
  function wrap(target, name, callback) {
    const original = target[name];
    if (typeof original !== 'function') return;
    const owned = Object.hasOwn(target, name);
    const wrapper = callback(original);
    target[name] = wrapper;
    restorers.push(() => {
      if (target[name] !== wrapper) return;
      if (owned) target[name] = original;
      else delete target[name];
    });
  }
  for (const scene of scenes) {
    for (const [method, phase] of [['onUpdate', 'update'], ['onDraw', 'draw']]) {
      const key = breakpointKey(scene.Id, phase);
      wrap(scene, method, original => function (...args) {
        const result = original.apply(this, args);
        if (!pending && shouldBreak(key)) pending = { id: scene.Id, phase };
        return result;
      });
    }
  }
  wrap(game, 'step', original => function (...args) {
    pending = null;
    if (!onSourceBreak) {
      const result = original.apply(this, args);
      if (pending) onBreak(pending.id, pending.phase);
      return result;
    }
    // The hook exists only while this Play instance is executing a frame.
    const previous = globalThis.__maverickPlayLine;
    let sourceHit = null;
    globalThis.__maverickPlayLine = (location, readers) => {
      if (sourceHit) return false;
      sourceHit = { ...location, locals: snapshotLocals(readers) };
      return true;
    };
    let result;
    try { result = original.apply(this, args); }
    finally {
      if (previous === undefined) delete globalThis.__maverickPlayLine;
      else globalThis.__maverickPlayLine = previous;
    }
    if (sourceHit) { onSourceBreak(sourceHit); return result; }
    const hit = pending; pending = null;
    if (hit) onBreak(hit.id, hit.phase);
    return result;
  });
  return () => { for (const restore of restorers.splice(0).reverse()) restore(); };
}

// Store a bounded copy at the statement. Never call application getters or toJSON.
export function snapshotLocals(readers) {
  function display(value, depth = 0) {
    if (typeof value === 'string') return JSON.stringify(value.slice(0, 180)) + (value.length > 180 ? '…' : '');
    if (typeof value === 'function') return '[function]';
    if (value === null || typeof value !== 'object') return String(value);
    if (depth) return Array.isArray(value) ? '[array]' : '[object]';
    if (ArrayBuffer.isView(value)) return '[binary view]';
    const keys = Array.isArray(value)
      ? Array.from({ length: Math.min(9, Object.getOwnPropertyDescriptor(value, 'length').value) }, (_, i) => String(i))
      : Object.keys(value);
    const entries = keys.slice(0, 8).map(key => {
      const property = Object.getOwnPropertyDescriptor(value, key);
      return key.slice(0, 60) + ': ' + (property && 'value' in property ? display(property.value, 1) : '[accessor]');
    });
    return '{' + entries.join(', ') + (keys.length > entries.length ? ', …' : '') + '}';
  }
  return readers.slice(0, 32).map(([key, read]) => {
    try { return key + ' = ' + display(read()); }
    catch { return key + ' = [unavailable]'; }
  });
}
