/** Update one named point light in scene metadata without changing the input scene. */
export function setSceneLight(scene, settings, light) {
  if (!/^#[0-9a-f]{6}$/i.test(settings.ambientColor) || !Number.isFinite(settings.ambientAlpha) || settings.ambientAlpha < 0 || settings.ambientAlpha > 1) throw new Error('Ambient color needs a six-digit hex value and opacity 0–1.');
  if (!/^[a-z][a-z0-9-]*$/.test(light.id) || ![light.x, light.y, light.radius, light.intensity].every(Number.isFinite) || light.radius <= 0 || light.intensity < 0 || light.intensity > 1 || !/^#[0-9a-f]{6}$/i.test(light.color)) throw new Error('Use a lowercase light ID, finite position, positive radius, hex color and intensity 0–1.');
  const next = structuredClone(scene);
  next.metadata ??= {};
  const current = next.metadata.maverickLighting;
  if (current && current.format !== 'maverick-lighting-v1') throw new Error('Scene metadata already contains non-Maverick lighting; preserve it or choose another scene.');
  const lights = current?.lights ?? [];
  const index = lights.findIndex(item => item.id === light.id);
  if (index < 0 && lights.length >= 64) throw new Error('A scene supports at most 64 lights.');
  if (index < 0) lights.push(light); else lights[index] = light;
  next.metadata.maverickLighting = { format: 'maverick-lighting-v1', ...settings, lights };
  return next;
}

export function removeSceneLight(scene, id) {
  const next = structuredClone(scene), data = next.metadata?.maverickLighting;
  if (data?.format !== 'maverick-lighting-v1' || !Array.isArray(data.lights) || !data.lights.some(light => light.id === id)) throw new Error(`Unknown light ${id}.`);
  data.lights = data.lights.filter(light => light.id !== id);
  return next;
}
