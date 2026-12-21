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
export function attachSceneBreakpoints(game, scenes, shouldBreak, onBreak) {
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
    const result = original.apply(this, args);
    const hit = pending; pending = null;
    if (hit) onBreak(hit.id, hit.phase);
    return result;
  });
  return () => { for (const restore of restorers.splice(0).reverse()) restore(); };
}
