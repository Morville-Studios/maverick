import { selectStartupSceneOperation } from './managed-project.mjs';

export const defaults = { label: 'Loading', accent: '#30d8fa', background: '#050811' };

export function loadingAssets(index) {
  return index.resources.filter(item => item.asset && ['spritesheet','font','sound'].includes(item.kind))
    .map(item => item.kind + ':' + item.id);
}

// The data graph includes indirect dependencies such as scene -> behavior -> clip -> sheet.
export function dependencies(resources, id) {
  const keys = new Set(['scene:' + id]);
  for (const key of keys) {
    for (const item of resources) {
      if (item.usedBy.some(source => source.split('/')[0] === key)) keys.add(item.kind + ':' + item.id);
    }
  }
  return keys;
}

export function loadingOperation(project, startup, draft) {
  const op = selectStartupSceneOperation(project, startup);
  const assets = new Set(loadingAssets(project.index));
  if (!draft.label?.trim() || draft.label.length > 64) throw Error('Enter a loading label of 1 to 64 characters.');
  for (const color of [draft.accent,draft.background]) {
    if (!/^#[0-9a-f]{6}$/i.test(color)) throw Error('Select a six-digit color.');
  }
  if (draft.logoAlt != null && (typeof draft.logoAlt !== 'string' || draft.logoAlt.length > 96)) throw Error('Use up to 96 characters for the logo description.');
  if (draft.logo && !assets.has('spritesheet:' + draft.logo)) throw Error('Choose an indexed PNG logo.');
  function check(keys, used) {
    for (const key of keys) {
      if (!assets.has(key)) throw Error('Missing asset ' + key);
      if (used.has(key)) throw Error('Duplicate loading assignment for ' + key);
      used.add(key);
    }
  }
  const shared = new Set();
  check(draft.shared, shared);
  for (const [id,entry] of Object.entries(draft.scenes)) {
    if (!project.index.resources.some(item => item.kind === 'scene' && item.id === id)) throw Error('Missing scene ' + id);
    const used = new Set(shared);
    check(entry.required, used);
    check(entry.optional, used);
  }
  op.index.loading = structuredClone(draft);
  return op;
}

export async function assetFile(project, key) {
  const item = project.index.resources.find(value => value.kind + ':' + value.id === key);
  const dirs = { spritesheet:'spritesheets', sound:'audio', font:'fonts' };
  const path = item?.asset;
  if (!path || !path.startsWith('src/content/' + dirs[item.kind] + '/') ||
      path.includes('\\') || path.split('/').some(p => !p || p === '..' || p === '.')) throw Error('Invalid asset path for ' + key);
  const parts = path.split('/');
  let dir = project.directory;
  for (const name of parts.slice(0,-1)) dir = await dir.getDirectoryHandle(name);
  return (await dir.getFileHandle(parts.at(-1))).getFile();
}

// Align visual authoring with the generated project's compatibility fallback:
// unassigned assets might still be referenced by handwritten scripts.
export function resolveBundles(index, resources, draft) {
  const result = structuredClone(draft);
  Object.setPrototypeOf(result.scenes,null);
  const media = loadingAssets(index);
  const auto = new Set();
  for (const { id } of index.resources.filter(item => item.kind === 'scene')) {
    const refs = dependencies(resources,id);
    const entry = result.scenes[id] ??= {required:[],optional:[]};
    entry.required ??= [];
    entry.optional ??= [];
    for (const key of media) {
      if (!refs.has(key) || result.shared.includes(key)) continue;
      if (!entry.required.includes(key)) entry.required.push(key);
      entry.optional = entry.optional.filter(value => value !== key);
    }
    for (const key of [...entry.required,...entry.optional]) auto.add(key);
  }
  return {plan:result, fallback:media.filter(key => !result.shared.includes(key) && !auto.has(key))};
}
