/** Samples Play hooks without changing game source; restore removes every wrapper. */
export function attachPlayProfiler(game, scenes, now = () => performance.now()) {
  const samples = new Map(), restorers = [];
  function wrap(target, method, label) {
    const original = target?.[method]; if (typeof original !== 'function') return;
    const wrapper = function (...args) {
      const start = now();
      try { return original.apply(this, args); }
      finally { const elapsed = Math.max(0, now() - start); const values = samples.get(label) ?? []; values.push(elapsed); if (values.length > 300) values.shift(); samples.set(label, values); }
    };
    target[method] = wrapper;
    restorers.push(() => { if (target[method] === wrapper) target[method] = original; });
  }
  wrap(game, 'step', 'frame'); wrap(game, 'onUpdate', 'game update'); wrap(game, 'onDraw', 'game draw');
  for (const scene of scenes) { wrap(scene, 'onUpdate', `scene:${scene.Id} update`); wrap(scene, 'onDraw', `scene:${scene.Id} draw`); }
  return {
    reset() { samples.clear(); },
    report() { return Array.from(samples, ([label, values]) => ({ label, count: values.length, average: values.reduce((sum, value) => sum + value, 0) / values.length, maximum: Math.max(...values) })).sort((a, b) => b.average - a.average); },
    dispose() { for (const restore of restorers.splice(0).reverse()) restore(); samples.clear(); },
  };
}
