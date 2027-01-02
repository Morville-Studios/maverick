'use strict';

const { fail, isValidTsIdentifier } = require('./project-data.cjs');

function renderGenerated(index) {
  if (index.schemaVersion >= 2) return renderGeneratedV2(index);
  const scenes = index.resources.filter(item => item.kind === 'scene' && item.script);
  for (const item of scenes) {
    if (!isValidTsIdentifier(item.export)) fail(`scene:${item.id}: invalid export identifier ${String(item.export)}`);
  }
  const imports = scenes.map((item, i) => `import { ${item.export} as Scene${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
  const lines = [
    '// Generated from maverick.project.json. Do not edit.',
    scenes.length > 0 ? "import type { Game, Scene } from '@morvillestudios/maverick';" : "import type { Game } from '@morvillestudios/maverick';",
    ...imports,
    '',
  ];
  if (scenes.length > 0) {
    lines.push('const ownedScenes = new WeakMap<object, Function>();', '');
  }
  lines.push('export function registerProject(game: Game): void {');
  if (scenes.length > 0) {
    lines.push('  const toAdd: Array<{ scene: Scene; ctor: Function }> = [];');
    scenes.forEach((item, i) => {
      const idLiteral = JSON.stringify(item.id);
      lines.push(`  if (game.Scenes.has(${idLiteral})) {`);
      lines.push(`    if (ownedScenes.get(game.Scenes.get(${idLiteral})) !== Scene${i}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Conflicting scene registration: ${item.id}`)});`);
      lines.push('    }');
      lines.push('  } else {');
      lines.push(`    const scene = new Scene${i}(game.Logger);`);
      lines.push(`    if (scene.Id !== ${idLiteral}) {`);
      lines.push(`      throw new Error(${JSON.stringify(`Scene ID mismatch for ${item.id}: `)} + scene.Id);`);
      lines.push('    }');
      lines.push(`    toAdd.push({ scene, ctor: Scene${i} });`);
      lines.push('  }');
    });
    lines.push('  for (const entry of toAdd) {');
    lines.push('    ownedScenes.set(entry.scene, entry.ctor);');
    lines.push('    game.Scenes.add(entry.scene);');
    lines.push('  }');
  }
  lines.push('}', '');
  return lines.join('\n');
}

function projectLoading(index) {
  const assets = new Map(index.resources.filter(r => r.asset && ['spritesheet','font','sound'].includes(r.kind)).map(r => [r.kind + ':' + r.id, r]));
  const loading = index.loading ?? {};
  if (!loading || typeof loading !== 'object' || Array.isArray(loading)) fail('Invalid loading settings');
  const bundles = loading.scenes ?? {};
  if (typeof bundles !== 'object' || Array.isArray(bundles)) fail('Invalid scene loading settings');
  const assigned = new Set();
  function check(keys) {
    if (!Array.isArray(keys) || new Set(keys).size !== keys.length) fail('Invalid or duplicate loading references');
    for (const key of keys) {
      if (!assets.has(key)) fail('Missing loading resource: ' + key);
      assigned.add(key);
    }
  }
  check(loading.shared ?? []);
  for (const [id, value] of Object.entries(bundles)) {
    if (!index.resources.some(r => r.kind === 'scene' && r.id === id)) fail('Missing loading scene: ' + id);
    if (!value || typeof value !== 'object' || Array.isArray(value)) fail('Invalid loading bundle: ' + id);
    check(value.required ?? []);
    check(value.optional ?? []);
    if ((value.optional ?? []).some(key => value.required?.includes(key) || loading.shared?.includes(key))) fail('Ambiguous loading reference in ' + id);
  }
  if (loading.logo && !assets.has('spritesheet:' + loading.logo)) fail('Missing loading logo: ' + loading.logo);
  for (const key of ['background','accent']) if (loading[key] != null && !/^#[a-f0-9]{6}$/i.test(loading[key])) fail('Invalid loading color: ' + key);
  if (loading.logoAlt != null && typeof loading.logoAlt !== 'string') fail('Invalid loading logo text');
  if (loading.label != null && (typeof loading.label !== 'string' || !loading.label.trim())) fail('Invalid loading label');
  const shared = [...(loading.shared ?? []), ...[...assets.keys()].filter(key => !assigned.has(key))];
  return {assets, shared, bundles, loading};
}

function renderLoading(index, lines, fonts, sounds) {
  const { assets, shared, bundles, loading } = projectLoading(index);
  const url = r => fonts.includes(r) ? 'fontUrl' + fonts.indexOf(r) : sounds.includes(r) ? 'soundUrl' + sounds.indexOf(r) : 'new URL(' + JSON.stringify('../' + r.asset.slice(4)) + ', import.meta.url).href';
  lines.push('export function getLoadingPlan(game: Game) {', '  return {',
    '    settings: ' + JSON.stringify({logoAlt:loading.logoAlt,background:loading.background,accent:loading.accent,label:loading.label}) + ',',
    '    logo: ' + (loading.logo ? url(assets.get('spritesheet:' + loading.logo)) : 'undefined') + ',',
    '    shared: ' + JSON.stringify(shared) + ' as string[],',
    '    scenes: ' + JSON.stringify(bundles) + ' as Record<string, {required?:string[];optional?:string[]}>,',
    '    media: new Map<string, {url:string; font?:()=>Promise<void>; frames?:()=>void}>([');
  for (const [key,item] of assets) {
    let fields = '';
    if (item.kind === 'font') {
      const i = fonts.indexOf(item), id = JSON.stringify(item.id);
      fields = ', font: () => loadFont(' + id + ', getManagedFont(' + id + ').family, fontUrl' + i + ', fontData' + i + '.weight, fontData' + i + '.style)';
    }
    if (item.kind === 'spritesheet' && item.format === 'maverick-frames-v1') {
      const id = JSON.stringify(item.id);
      fields = ', frames: () => { const sheet = getManagedSheet(' + id + '); for (const frame of sheet.frames) { const name = ' + id + ' + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, ' + id + ', { source:' + id + ', spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } }';
    }
    lines.push('      [' + JSON.stringify(key) + ', { url:' + url(item) + fields + ' }],');
  }
  lines.push('    ])', '  };', '}', '');
}

function renderGeneratedV2(index) {
  const scenes = index.resources.filter(item => item.kind === 'scene');
  const objects = index.resources.filter(item => item.kind === 'object');
  const sheets = index.resources.filter(item => item.kind === 'spritesheet' && item.format === 'maverick-frames-v1');
  const clips = index.resources.filter(item => item.kind === 'animation' && item.format === 'maverick-clip-v1');
  const maps = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'map' && ['maverick-map-v1', 'maverick-map-v2'].includes(item.format)) : [];
  const sounds = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'sound' && item.format === 'maverick-sound-v1') : [];
  const fonts = index.schemaVersion >= 3 ? index.resources.filter(item => item.kind === 'font' && item.format === 'maverick-font-v1') : [];
  const layouts = index.schemaVersion >= 4 ? index.resources.filter(item => item.kind === 'ui' && item.format === 'maverick-ui-v1') : [];
  const behaviors = index.schemaVersion >= 6 ? index.resources.filter(item => item.kind === 'behavior' && item.format === 'maverick-behavior-v1') : [];
  const hasMedia = sheets.length > 0 || clips.length > 0;
  const lines = [
    '// Generated from maverick.project.json. Do not edit.',
    "import { Scene, SceneSerializer, PrefabRegistry } from '@morvillestudios/maverick';",
    "import type { Game, ElementFactory } from '@morvillestudios/maverick';",
  ];
  if (hasMedia) lines.push("import type { FrameSheet, AnimationClip } from '@morvillestudios/maverick';");
  if (maps.length) lines.push("import { ManagedTileMap } from '@morvillestudios/maverick';", "import type { ManagedMapData } from '@morvillestudios/maverick';");
  if (layouts.length) lines.push("import type { ManagedUILayoutData } from '@morvillestudios/maverick';");
  if (layouts.length && index.schemaVersion >= 6) lines.push("import { ManagedVisualScene } from '@morvillestudios/maverick';");
  if (behaviors.length) lines.push("import { VisualBehaviorRunner, createVisualSceneHost, SaveManager } from '@morvillestudios/maverick';", "import type { VisualBehaviorProgram, VisualExtension } from '@morvillestudios/maverick';");
  if (objects.some(item => item.visualFactory === true)) lines.push("import { ManagedVisualElement } from '@morvillestudios/maverick';");
  scenes.forEach((item, i) => {
    if (item.script) lines.push(`import { ${item.export} as Scene${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
    if (item.data) lines.push(`import sceneData${i} from ${JSON.stringify('../' + item.data.slice(4))};`);
  });
  objects.forEach((item, i) => {
    if (item.factory !== false && !item.visualFactory) lines.push(`import { ${item.export} as Object${i} } from ${JSON.stringify('../' + item.script.slice(4).replace(/\.[cm]?tsx?$/, ''))};`);
    if (item.format === 'maverick-object-v1') lines.push(`import objectData${i} from ${JSON.stringify('../' + item.data.slice(4))};`);
  });
  sheets.forEach((item, i) => lines.push(`import sheetData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  clips.forEach((item, i) => lines.push(`import clipData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  maps.forEach((item, i) => lines.push(`import mapData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  sounds.forEach((item, i) => { lines.push(`import soundData${i} from ${JSON.stringify('../' + item.data.slice(4))};`); lines.push(`import soundUrl${i} from ${JSON.stringify('../' + item.asset.slice(4) + '?url')};`); });
  fonts.forEach((item, i) => { lines.push(`import fontData${i} from ${JSON.stringify('../' + item.data.slice(4))};`); lines.push(`import fontUrl${i} from ${JSON.stringify('../' + item.asset.slice(4) + '?url')};`); });
  layouts.forEach((item, i) => lines.push(`import uiData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  behaviors.forEach((item, i) => lines.push(`import behaviorData${i} from ${JSON.stringify('../' + item.data.slice(4))};`));
  lines.push('', 'const ownedScenes = new WeakSet<Scene>();', '',
    `export function getStartupSceneId(): string { return ${JSON.stringify(index.startupSceneId)}; }`, '');
  if (hasMedia) {
    lines.push('const ownedMedia = new WeakMap<Game, { sources: Map<string, object>; sprites: Map<string, object> }>();', '');
    lines.push('export function getManagedSheet(id: string): FrameSheet {', '  switch (id) {');
    sheets.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return sheetData${i} as unknown as FrameSheet;`));
    lines.push('    default: throw new Error(`Unknown managed sheet: ${id}`);', '  }', '}', '');
    lines.push('export function getManagedClip(id: string): AnimationClip {', '  switch (id) {');
    clips.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: { const data = clipData${i} as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: ${JSON.stringify(item.id)}, frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }`));
    lines.push('    default: throw new Error(`Unknown managed clip: ${id}`);', '  }', '}', '');
  }
  if (maps.length) {
    lines.push('export function getManagedMapData(id: string): ManagedMapData {', '  switch (id) {');
    maps.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return mapData${i} as unknown as ManagedMapData;`));
    lines.push('    default: throw new Error(`Unknown managed map: ${id}`);', '  }', '}', '');
  }
  if (layouts.length) {
    lines.push('export function getManagedUILayout(id: string): ManagedUILayoutData {', '  switch (id) {');
    layouts.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return uiData${i} as unknown as ManagedUILayoutData;`));
    lines.push('    default: throw new Error(`Unknown managed UI layout: ${id}`);', '  }', '}', '');
  }
  if (behaviors.length) lines.push('let visualSaves: SaveManager | null = null;', '');
  if (behaviors.length) {
    lines.push('function getManagedBehavior(id: string): VisualBehaviorProgram {', '  switch (id) {');
    behaviors.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return behaviorData${i} as unknown as VisualBehaviorProgram;`));
    lines.push('    default: throw new Error(`Unknown managed behavior: ${id}`);', '  }', '}', '');
  }
  if (sounds.length) {
    lines.push('const ownedSounds = new WeakMap<Game, Map<string, object>>();', '');
    lines.push("export type ManagedSoundCue = { id: string; role: 'sfx' | 'music'; volume: number; loop: boolean; bus?: string; crossfadeSeconds?: number; region?: import('@morvillestudios/maverick').MusicLoopRegion; spatial?: { source: { x: number; y: number }; maxDistance: number; panRange?: number } };", '');
    lines.push('export function getManagedSound(id: string): ManagedSoundCue {', '  switch (id) {');
    sounds.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return soundData${i} as ManagedSoundCue;`));
    lines.push('    default: throw new Error(`Unknown managed sound: ${id}`);', '  }', '}', '');
  }
  if (fonts.length) {
    lines.push('const ownedFonts = new WeakMap<Game, Map<string, object>>();', 'const fontLoads = new Map<string, Promise<void>>();', '');
    lines.push("export function getManagedFont(id: string): { family: string; size: string; color: string; weight: 'normal' | 'bold'; style: 'normal' | 'italic' } {", '  switch (id) {');
    fonts.forEach((item, i) => lines.push(`    case ${JSON.stringify(item.id)}: return { family: ${JSON.stringify(`maverick-${index.projectId}-${item.id}`)}, size: fontData${i}.size, color: fontData${i}.color, weight: fontData${i}.weight as 'normal' | 'bold', style: fontData${i}.style as 'normal' | 'italic' };`));
    lines.push('    default: throw new Error(`Unknown managed font: ${id}`);', '  }', '}', '');
    lines.push('async function loadFont(id: string, family: string, url: string, weight: string, style: string): Promise<void> {',
      '  if (fontLoads.has(id)) return fontLoads.get(id)!;',
      '  const pending = (async () => {',
      '    const response = await fetch(url);',
      '    if (!response.ok) throw new Error(`Failed to fetch managed font ${id}: HTTP ${response.status}`);',
      '    const face = await new FontFace(family, await response.arrayBuffer(), { weight, style }).load();',
      '    document.fonts.add(face);',
      '  })();',
      '  fontLoads.set(id, pending);',
      '  void pending.catch(() => { if (fontLoads.get(id) === pending) fontLoads.delete(id); });',
      '  return pending;', '}', '');
    lines.push('export async function preloadManagedFonts(): Promise<void> {',
      "  if (typeof document === 'undefined' || typeof FontFace === 'undefined') return;", '  await Promise.all([');
    fonts.forEach((item, i) => lines.push(`    loadFont(${JSON.stringify(item.id)}, ${JSON.stringify(`maverick-${index.projectId}-${item.id}`)}, fontUrl${i}, fontData${i}.weight, fontData${i}.style),`));
    lines.push('  ]);', '}', '');
  }
  renderLoading(index, lines, fonts, sounds);
  lines.push(
    behaviors.length ? 'export function registerProject(game: Game, visualExtensions: Record<string, VisualExtension> = {}): void {' : 'export function registerProject(game: Game): void {',
    '  const prefabs = new PrefabRegistry();');
  if (behaviors.length) lines.push(`  visualSaves ??= new SaveManager(${JSON.stringify(index.projectId)});`);
  objects.forEach((item, i) => {
    if (item.visualFactory) {
      lines.push(`  prefabs.register(${JSON.stringify(item.id)}, (logger, config, state) => new ManagedVisualElement(logger, config, state));`);
    } else if (item.factory !== false) {
      lines.push(`  const factory${i}: ElementFactory = Object${i};`);
      lines.push(`  prefabs.register(${JSON.stringify(item.id)}, factory${i});`);
    }
  });
  lines.push('  const toAdd: Scene[] = [];');
  scenes.forEach((item, i) => {
    const id = JSON.stringify(item.id);
    lines.push(`  if (game.Scenes.has(${id})) {`,
      `    if (!ownedScenes.has(game.Scenes.get(${id}))) throw new Error(${JSON.stringify(`Conflicting scene registration: ${item.id}`)});`,
      '  } else {',
      item.script ? `    const scene = new Scene${i}(game.Logger);` : layouts.length && index.schemaVersion >= 6
        ? `    const visualUiId${i} = (sceneData${i} as unknown as { metadata?: { visualUiLayoutId?: string } }).metadata?.visualUiLayoutId;\n    const scene = visualUiId${i} ? new ManagedVisualScene(game.Logger, ${id}, game, getManagedUILayout(visualUiId${i}), ${JSON.stringify(item.behaviorIds ?? [])}) : new Scene(game.Logger, { id: ${id} });`
        : `    const scene = new Scene(game.Logger, { id: ${id} });`,
      `    if (scene.Id !== ${id}) throw new Error(${JSON.stringify(`Scene ID mismatch for ${item.id}: `)} + scene.Id);`);
    if (item.mapId) lines.push(`    if (scene.Map) throw new Error(${JSON.stringify(`Scene ${item.id} already owns a map; remove its scripted map before attaching the managed map.`)});`, `    scene.setMap(new ManagedTileMap(getManagedMapData(${JSON.stringify(item.mapId)})));`);
    const soundHost = sounds.length ? `id => { const cue = getManagedSound(id); const pending = game.Sounds.preload(id).then(() => cue.role === 'music'
      ? cue.crossfadeSeconds ? game.Sounds.crossfadeMusic(id, cue.crossfadeSeconds, { volume: cue.volume, loop: cue.loop, region: cue.region }) : game.Sounds.playMusic(id, { volume: cue.volume, loop: cue.loop, region: cue.region })
      : cue.spatial ? game.Sounds.playSpatial(id, cue.spatial.source, scene.Camera ? { x: scene.Camera.x, y: scene.Camera.y } : { x: (game.Viewport.Config.width ?? 360) / 2, y: (game.Viewport.Config.height ?? 270) / 2 },
          { volume: cue.volume, loop: cue.loop, bus: cue.bus ?? 'sfx', maxDistance: cue.spatial.maxDistance, panRange: cue.spatial.panRange })
        : game.Sounds.play(id, { volume: cue.volume, loop: cue.loop, bus: cue.bus ?? 'sfx' }));
      void pending.catch(error => game.Logger.warn(\`Visual sound \${id}: \${String(error)}\`)); }` : 'undefined';
    const frameHost = `[${sheets.map(sheet => `getManagedSheet(${JSON.stringify(sheet.id)})`).join(', ')}]`;
    const clipHost = `[${clips.map(clip => `getManagedClip(${JSON.stringify(clip.id)})`).join(', ')}]`;
    for (const behaviorId of item.behaviorIds ?? []) {
      const behaviorIndex = behaviors.findIndex(behavior => behavior.id === behaviorId);
      if (behaviorIndex < 0) fail(`scene:${item.id}: missing behavior ${behaviorId}`);
      lines.push(`    scene.addVisualBehavior(new VisualBehaviorRunner(behaviorData${behaviorIndex} as unknown as VisualBehaviorProgram, visualExtensions, createVisualSceneHost(game, scene, ${soundHost}, ${frameHost}, visualSaves, undefined, ${clipHost})));`);
    }
    objects.forEach((object, j) => {
      if (object.format === 'maverick-object-v1') lines.push(`    scene.registerObjectDefinition(objectData${j} as unknown as import('@morvillestudios/maverick').ManagedObjectDefinition);`);
    });
    if (item.data) {
      lines.push(`    SceneSerializer.populate(scene, sceneData${i}, prefabs);`);
      if (objects.some(object => object.visualFactory === true)) lines.push(
        `    for (const object of (sceneData${i} as unknown as { elements: { name: string; visualPhysics?: import('@morvillestudios/maverick').KinematicConfig }[] }).elements) {`,
        '      const element = scene.Elements.get(object.name);',
        `      if (element instanceof ManagedVisualElement) element.configureManagedFrames(${frameHost});`,
        '      if (object.visualPhysics) scene.addVisualPhysics(object.name, object.visualPhysics);',
        '    }');
      if (behaviors.length) lines.push(`    for (const object of (sceneData${i} as unknown as { elements: { name: string; behaviorIds?: string[] }[] }).elements) {`,
        '      for (const behaviorId of object.behaviorIds ?? []) {',
        `        scene.addObjectVisualBehavior(object.name, new VisualBehaviorRunner(getManagedBehavior(behaviorId), visualExtensions, createVisualSceneHost(game, scene, ${soundHost}, ${frameHost}, visualSaves, object.name, ${clipHost})));`,
        '      }', '    }');
    }
    lines.push('    toAdd.push(scene);', '  }');
  });
  if (hasMedia) {
    lines.push('  const priorMedia = ownedMedia.get(game) ?? { sources: new Map<string, object>(), sprites: new Map<string, object>() };');
    sheets.forEach((item, i) => {
      lines.push(`  if (game.Sprites.hasSource(${JSON.stringify(item.id)}) && priorMedia.sources.get(${JSON.stringify(item.id)}) !== game.Sprites.sources[${JSON.stringify(item.id)}]) throw new Error(${JSON.stringify(`Conflicting sprite source: ${item.id}`)});`);
      lines.push(`  for (const frame of sheetData${i}.frames) {`);
      lines.push(`    const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
      lines.push('    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);');
      lines.push('  }');
    });
    lines.push('  const addedSources: string[] = [];', '  const addedSprites: string[] = [];');
  }
  if (sounds.length) {
    lines.push('  const priorSounds = ownedSounds.get(game) ?? new Map<string, object>();');
    sounds.forEach(item => lines.push(`  if (game.Sounds.getSourceRegistration(${JSON.stringify(item.id)}) && priorSounds.get(${JSON.stringify(item.id)}) !== game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})) throw new Error(${JSON.stringify(`Conflicting sound source: ${item.id}`)});`));
    lines.push('  const addedSounds: string[] = [];');
  }
  if (fonts.length) {
    lines.push('  const priorFonts = ownedFonts.get(game) ?? new Map<string, object>();');
    fonts.forEach(item => lines.push(`  if (game.Fonts.has(${JSON.stringify(item.id)}) && priorFonts.get(${JSON.stringify(item.id)}) !== game.Fonts.get(${JSON.stringify(item.id)})) throw new Error(${JSON.stringify(`Conflicting font registration: ${item.id}`)});`));
    lines.push('  const addedFonts: string[] = [];');
  }
  lines.push('  const added: Scene[] = [];', '  try {');
  if (sounds.length) lines.push('    if (!(game as {managedLaunch?: boolean}).managedLaunch) {');
  sounds.forEach((item, i) => lines.push(`    if (!game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})) {`, `      game.Sounds.addSource(${JSON.stringify(item.id)}, soundUrl${i});`, `      addedSounds.push(${JSON.stringify(item.id)});`, '    }'));
  if (sounds.length) lines.push('    }');
  fonts.forEach(item => lines.push(`    if (!game.Fonts.has(${JSON.stringify(item.id)})) {`, `      game.Fonts.add(${JSON.stringify(item.id)}, getManagedFont(${JSON.stringify(item.id)}));`, `      addedFonts.push(${JSON.stringify(item.id)});`, '    }'));
  if (sheets.length) lines.push('    if (!(game as {managedLaunch?: boolean}).managedLaunch) {');
  sheets.forEach((item, i) => {
    lines.push(`    if (!game.Sprites.hasSource(${JSON.stringify(item.id)})) {`);
    lines.push(`      game.Sprites.addSource(${JSON.stringify(item.id)}, new URL(${JSON.stringify('../' + item.asset.slice(4))}, import.meta.url).href);`);
    lines.push(`      addedSources.push(${JSON.stringify(item.id)});`, '    }');
    lines.push(`    for (const frame of sheetData${i}.frames) {`);
    lines.push(`      const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
    lines.push('      if (!game.Sprites.hasSprite(id)) {');
    lines.push(`        game.Sprites.addSprite(id, ${JSON.stringify(item.id)}, { source: ${JSON.stringify(item.id)}, spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData${i}.renderScale, y: -frame.pivot.y * sheetData${i}.renderScale }, scale: sheetData${i}.renderScale });`);
    lines.push('        addedSprites.push(id);', '      }', '    }');
  });
  if (sheets.length) lines.push('    }');
  lines.push('    for (const scene of toAdd) {',
    '      game.Scenes.add(scene);', '      added.push(scene);', '    }',
    '  } catch (error) {', '    for (const scene of added.reverse()) game.Scenes.remove(scene.Id);',
    ...(hasMedia ? ['    for (const id of addedSprites.reverse()) game.Sprites.removeSprite(id);', '    for (const id of addedSources.reverse()) game.Sprites.unload(id);'] : []),
    ...(sounds.length ? ['    for (const id of addedSounds.reverse()) game.Sounds.unload(id);'] : []),
    ...(fonts.length ? ['    for (const id of addedFonts.reverse()) game.Fonts.remove(id);'] : []),
    '    throw error;', '  }',
    '  for (const scene of added) ownedScenes.add(scene);');
  if (hasMedia) {
    sheets.forEach((item, i) => {
      lines.push(`  priorMedia.sources.set(${JSON.stringify(item.id)}, game.Sprites.sources[${JSON.stringify(item.id)}]);`);
      lines.push(`  for (const frame of sheetData${i}.frames) {`);
      lines.push(`    const id = ${JSON.stringify(item.id + '/')} + frame.id;`);
      lines.push('    priorMedia.sprites.set(id, game.Sprites.sprites[id]);', '  }');
    });
    lines.push('  ownedMedia.set(game, priorMedia);');
  }
  if (sounds.length) {
    sounds.forEach(item => lines.push(`  priorSounds.set(${JSON.stringify(item.id)}, game.Sounds.getSourceRegistration(${JSON.stringify(item.id)})!);`));
    lines.push('  ownedSounds.set(game, priorSounds);');
  }
  if (fonts.length) {
    fonts.forEach(item => lines.push(`  priorFonts.set(${JSON.stringify(item.id)}, game.Fonts.get(${JSON.stringify(item.id)}));`));
    lines.push('  ownedFonts.set(game, priorFonts);');
  }
  lines.push('}', '');
  return lines.join('\n');
}

module.exports = { renderGenerated, projectLoading };
