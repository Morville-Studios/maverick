/** Pauses at the completed frame boundary after a selected scene update. */
export function attachSceneBreakpoints(game, scenes, shouldBreak, onBreak) {
  const restorers = [];
  let pending = null;
  for (const scene of scenes) {
    const original = scene.onUpdate;
    const wrapper = function (...args) {
      const result = original.apply(this, args);
      if (shouldBreak(scene.Id)) pending = scene.Id;
      return result;
    };
    scene.onUpdate = wrapper;
    restorers.push(() => { if (scene.onUpdate === wrapper) scene.onUpdate = original; });
  }
  const originalStep = game.step;
  const step = function (...args) {
    pending = null;
    const result = originalStep.apply(this, args);
    const hit = pending; pending = null;
    if (hit) onBreak(hit);
    return result;
  };
  game.step = step;
  restorers.push(() => { if (game.step === step) game.step = originalStep; });
  return () => { for (const restore of restorers.splice(0).reverse()) restore(); };
}
