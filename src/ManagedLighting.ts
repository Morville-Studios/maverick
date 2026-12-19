import { Lighting2D, type PointLight2D } from './Lighting2D';

/** Portable scene metadata for authored ambient and point lights. */
export interface ManagedLightingData { format: 'maverick-lighting-v1'; ambientColor: string; ambientAlpha: number; lights: PointLight2D[] }

export function validateManagedLighting(value: unknown): ManagedLightingData {
  const data = value as ManagedLightingData;
  if (!data || typeof data !== 'object' || data.format !== 'maverick-lighting-v1' || !/^#[0-9a-f]{6}$/i.test(data.ambientColor) || !Number.isFinite(data.ambientAlpha) || data.ambientAlpha < 0 || data.ambientAlpha > 1 || !Array.isArray(data.lights) || data.lights.length > 64) throw new Error('Invalid scene lighting.');
  const ids = new Set<string>();
  for (const light of data.lights) {
    if (!light || !/^[a-z][a-z0-9-]*$/.test(light.id) || ids.has(light.id) || !Number.isFinite(light.x) || !Number.isFinite(light.y) || !Number.isFinite(light.radius) || light.radius <= 0 || (light.color !== undefined && !/^#[0-9a-f]{6}$/i.test(light.color)) || (light.intensity !== undefined && (!Number.isFinite(light.intensity) || light.intensity < 0 || light.intensity > 1)) || (light.enabled !== undefined && typeof light.enabled !== 'boolean')) throw new Error(`Invalid scene light ${String(light?.id)}.`);
    ids.add(light.id);
  }
  return data;
}

/** Creates a lighting renderer without retaining mutable authored data. */
export function createManagedLighting(value: unknown): Lighting2D {
  const data = validateManagedLighting(value);
  const lighting = new Lighting2D({ ambientColor: data.ambientColor, ambientAlpha: data.ambientAlpha });
  for (const light of data.lights) lighting.addLight({ ...light });
  return lighting;
}
