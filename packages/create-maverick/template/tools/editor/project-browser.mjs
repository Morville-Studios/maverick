import { readManagedScene } from './managed-project.mjs';

const roots = { map: 'maps', animation: 'animations', behavior: 'behaviors' };

async function readIndexedJson(project, item) {
  const root = roots[item.kind];
  const prefix = `src/content/${root}/`;
  const relative = item.data;
  if (typeof relative !== 'string' || !relative.startsWith(prefix) || !relative.endsWith('.json') ||
      relative.includes('\\') || relative.split('/').some(part => !part || part === '.' || part === '..')) {
    throw new Error(`${item.kind}:${item.id}: invalid indexed data path ${String(relative)}`);
  }
  let handle = project.directory;
  try {
    for (const part of relative.split('/').slice(0, -1)) handle = await handle.getDirectoryHandle(part);
    const file = await (await handle.getFileHandle(relative.split('/').at(-1))).getFile();
    return JSON.parse(await file.text());
  } catch (error) {
    throw new Error(`${item.kind}:${item.id}: cannot read ${relative}: ${error.message}`);
  }
}

/** Known data references only. TypeScript and arbitrary element state remain opaque. */
export async function inspectProjectResources(project) {
  const resources = project.index.resources.map(item => ({
    kind: item.kind, id: item.id, paths: [item.data, item.script, item.asset].filter(Boolean),
    usedBy: [], codeReferencesUnknown: true,
  }));
  const byKey = new Map(resources.map(item => [`${item.kind}:${item.id}`, item]));
  const addUse = (kind, id, source) => {
    const target = byKey.get(`${kind}:${id}`);
    if (target && !target.usedBy.includes(source)) target.usedBy.push(source);
  };
  for (const scene of project.scenes) {
    const data = await readManagedScene(project, scene.id);
    for (const element of data.elements) {
      if (typeof element?.type === 'string') addUse('object', element.type, `scene:${scene.id}`);
    }
  }
  for (const item of project.index.resources) {
    if (item.kind === 'scene' && typeof item.mapId === 'string') addUse('map', item.mapId, `scene:${item.id}`);
    if (item.kind === 'scene' && Array.isArray(item.behaviorIds)) for (const id of item.behaviorIds) addUse('behavior', id, `scene:${item.id}`);
    if (item.kind === 'animation' && item.format === 'maverick-clip-v1') {
      const data = await readIndexedJson(project, item);
      if (typeof data.sheet === 'string') addUse('spritesheet', data.sheet, `animation:${item.id}`);
    }
    if (item.kind === 'map' && ['maverick-map-v1', 'maverick-map-v2'].includes(item.format)) {
      const data = await readIndexedJson(project, item);
      const sprites = [...(Array.isArray(data.palette) ? data.palette.map(tile => tile?.sprite) : []),
        ...Object.values(data.cliffFaceFrames ?? {})];
      for (const sprite of sprites) if (typeof sprite === 'string' && sprite.includes('/')) {
        addUse('spritesheet', sprite.split('/')[0], `map:${item.id}`);
      }
    }
  }
  return resources;
}
