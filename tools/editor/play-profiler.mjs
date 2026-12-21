/** All hook timings are synchronous wall-clock milliseconds, excluding idle time between steps. */
export function attachPlayProfiler(game, scenes, now = () => performance.now()) {
  const samples = new Map(), restorers = [];
  let active = null, disposed = false, generation = 0;
  function wrap(target, method, label) {
    const original = target?.[method];
    if (typeof original !== 'function') return;
    const own = Object.hasOwn(target, method);
    const wrapper = function (...args) {
      if (disposed) return original.apply(this, args);
      const parent = active, sample = { start: now(), children: 0, generation };
      active = sample;
      try { return original.apply(this, args); }
      finally {
        const elapsed = Math.max(0, now() - sample.start);
        active = parent;
        if (parent) parent.children += elapsed;
        if (!disposed && generation === sample.generation) {
          const values = samples.get(label) ?? [];
          values.push({ elapsed, self: Math.max(0, elapsed - sample.children) });
          if (values.length > 300) values.shift();
          samples.set(label, values);
        }
      }
    };
    target[method] = wrapper;
    restorers.push(() => {
      if (target[method] !== wrapper) return;
      if (own) target[method] = original;
      else delete target[method];
    });
  }
  wrap(game, 'step', 'frame'); wrap(game, 'onUpdate', 'game update'); wrap(game, 'onDraw', 'game draw');
  for (const scene of scenes) { wrap(scene, 'onUpdate', `scene:${scene.Id} update`); wrap(scene, 'onDraw', `scene:${scene.Id} draw`); }
  return {
    reset() { generation++; samples.clear(); },
    report({ detailed = false } = {}) {
      return Array.from(samples, ([label, values]) => {
        const count = values.length;
        const times = values.map(value => value.elapsed);
        const summary = { label, count, average: times.reduce((sum, value) => sum + value, 0) / count, maximum: Math.max(...times) };
        if (!detailed) return summary;
        const self = values.reduce((sum, value) => sum + value.self, 0) / count;
        const p95 = times.sort((a, b) => a - b)[Math.ceil(count * .95) - 1];
        return { ...summary, self, p95 };
      }).sort((a, b) => detailed ? b.self - a.self : b.average - a.average);
    },
    dispose() { disposed = true; for (const restore of restorers.splice(0).reverse()) restore(); samples.clear(); },
  };
}
