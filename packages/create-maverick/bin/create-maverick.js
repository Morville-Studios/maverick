#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { renderGenerated } = require('../lib/project.cjs');

const options = { width: 640, height: 360, projectId: null, template: 'starter', renderer: 'canvas2d', inputPreset: 'keyboard', startupScene: 'starter', basePath: './' };
let targetName = null;
const args = process.argv.slice(2);
for (let i = 0; i < args.length; i++) {
  const arg = args[i];
  if (['--project-id', '--width', '--height', '--template', '--renderer', '--input-preset', '--startup-scene', '--base-path'].includes(arg)) {
    const value = args[++i];
    if (!value || value.startsWith('--')) { console.error(`${arg} requires a value.`); process.exit(1); }
    if (arg === '--project-id') options.projectId = value;
    else if (arg === '--template') options.template = value;
    else if (arg === '--renderer') options.renderer = value;
    else if (arg === '--input-preset') options.inputPreset = value;
    else if (arg === '--startup-scene') options.startupScene = value;
    else if (arg === '--base-path') options.basePath = value;
    else options[arg.slice(2)] = Number(value);
  } else if (arg.startsWith('--') || targetName !== null) {
    console.error(`Unexpected argument: ${arg}`); process.exit(1);
  } else targetName = arg;
}
targetName ??= 'my-maverick-game';
for (const key of ['width', 'height']) {
  if (!Number.isSafeInteger(options[key]) || options[key] < 64 || options[key] > 4096) {
    console.error(`${key} must be a whole number from 64 to 4096 logical pixels.`); process.exit(1);
  }
}
if (options.projectId !== null && !/^[a-z][a-z0-9-]*$/.test(options.projectId)) {
  console.error('Project ID must begin with a lowercase letter and use only lowercase letters, digits or hyphens.'); process.exit(1);
}
if (!['starter', 'blank', 'platformer', 'top-down', 'isometric', 'visual-game'].includes(options.template)) {
  console.error('Template must be starter, blank, platformer, top-down, isometric or visual-game.'); process.exit(1);
}
if (!['canvas2d', 'webgl2', 'three'].includes(options.renderer)) {
  console.error('Renderer must be canvas2d, webgl2 or three.'); process.exit(1);
}
if (!['keyboard', 'keyboard-gamepad'].includes(options.inputPreset)) {
  console.error('Input preset must be keyboard or keyboard-gamepad.'); process.exit(1);
}
if (!['starter', 'title'].includes(options.startupScene)) {
  console.error('Startup scene must be starter or title.'); process.exit(1);
}
if (!/^(?:\.\/|\/(?:[a-zA-Z0-9._~-]+\/)*)$/.test(options.basePath) ||
    options.basePath.startsWith('/') && options.basePath.split('/').some(part => part === '.' || part === '..')) {
  console.error('Build base path must be ./, /, or an absolute URL path ending in /, such as /games/demo/.'); process.exit(1);
}
const targetDir = path.resolve(process.cwd(), targetName);
if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
  console.error(`Directory "${targetName}" already exists and is not empty.`);
  process.exit(1);
}

function write(relative, content) {
  const destination = path.join(targetDir, relative);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.writeFileSync(destination, content);
}
function json(value) { return JSON.stringify(value, null, 2) + '\n'; }
function copyTemplate(directory, relative = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const next = path.join(relative, entry.name);
    if (entry.isDirectory()) copyTemplate(path.join(directory, entry.name), next);
    else if (options.template === 'starter' || ![
      'src/content/objects/Marker.ts', 'src/content/spritesheets/marker.json', 'src/content/spritesheets/marker.png',
      ...(options.template === 'visual-game' ? ['src/content/scenes/StarterScene.ts'] : []),
    ].includes(next.replace(/\\/g, '/'))) write(next, fs.readFileSync(path.join(directory, entry.name)));
  }
}

const projectName = path.basename(targetDir).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const project = {
  schemaVersion: 4,
  projectId: options.projectId ?? projectName.replace(/^[^a-z]+/, 'game-'),
  startupSceneId: options.startupScene,
  resources: [
    { kind: 'scene', id: 'starter', data: 'src/content/scenes/starter.scene.json', script: 'src/content/scenes/StarterScene.ts', export: 'StarterScene' },
    { kind: 'object', id: 'marker', script: 'src/content/objects/Marker.ts', export: 'createMarker' },
    { kind: 'spritesheet', id: 'marker', data: 'src/content/spritesheets/marker.json', asset: 'src/content/spritesheets/marker.png' },
  ],
};
if (options.template !== 'starter') project.resources = project.resources.filter(item => item.kind === 'scene');
if (options.startupScene === 'title') project.resources.push({ kind: 'scene', id: 'title', data: 'src/content/scenes/title.scene.json', script: 'src/content/scenes/TitleScene.ts', export: 'TitleScene' });
if (options.template === 'isometric') {
  project.resources.find(item => item.kind === 'scene' && item.id === 'starter').mapId = 'ground';
  project.resources.push(
    { kind: 'spritesheet', id: 'ground', format: 'maverick-frames-v1', data: 'src/content/spritesheets/ground.frames.json', asset: 'src/content/spritesheets/ground.png' },
    { kind: 'map', id: 'ground', format: 'maverick-map-v1', data: 'src/content/maps/ground.map.json' },
  );
}
const visualTemplate = options.template === 'visual-game' ? require('../lib/starter-scenes/visual-game.cjs').visualGameTemplate() : null;
if (visualTemplate) { project.schemaVersion = 6; project.resources = visualTemplate.resources; }

const gameSource = fs.readFileSync(path.join(__dirname, '../template/src/game/MyGame.ts'), 'utf8');
const defaultViewport = 'width: 640, height: 360';
if (!gameSource.includes(defaultViewport)) throw new Error('Starter viewport template changed; update create-maverick settings replacement.');
copyTemplate(path.join(__dirname, '../template'));
if (options.template !== 'starter' && !visualTemplate) {
  const source = fs.readFileSync(path.join(__dirname, '../lib/starter-scenes', `${options.template}.ts`), 'utf8');
  write('src/content/scenes/StarterScene.ts', source);
  write('src/content/scenes/starter.scene.json', json({ version: 1, id: 'starter', depthSort: false, elements: [] }));
}
if (options.startupScene === 'title' && !visualTemplate) {
  write('src/content/scenes/TitleScene.ts', fs.readFileSync(path.join(__dirname, '../lib/starter-scenes/title.ts'), 'utf8'));
  write('src/content/scenes/title.scene.json', json({ version: 1, id: 'title', depthSort: false, elements: [] }));
}
if (options.template === 'isometric') {
  const { groundTilesPng } = require('../lib/starter-scenes/ground-tile.cjs');
  write('src/content/spritesheets/ground.png', groundTilesPng());
  write('src/content/spritesheets/ground.frames.json', json({ schemaVersion: 1, id: 'ground', image: { width: 128, height: 32 }, renderScale: 1,
    frames: [
      { id: 'grass', rect: { x: 0, y: 0, width: 64, height: 32 }, pivot: { x: 0, y: 0 }, regions: [] },
      { id: 'stone', rect: { x: 64, y: 0, width: 64, height: 32 }, pivot: { x: 0, y: 0 }, regions: [] },
    ] }));
  const ground = Array(36).fill('grass'); ground[16] = 'stone';
  write('src/content/maps/ground.map.json', json({ schemaVersion: 1, id: 'ground', orientation: 'isometric', columns: 6, rows: 6,
    tileWidth: 64, tileHeight: 32, origin: { x: Math.floor(options.width / 2), y: Math.max(44, Math.floor(options.height / 2) - 80) },
    palette: [{ id: 'grass', sprite: 'ground/grass', solid: false }, { id: 'stone', sprite: 'ground/stone', solid: true }],
    layers: [{ id: 'ground', visible: true, alpha: 1, collisionEnabled: true, data: ground }] }));
}
if (visualTemplate) for (const [relative, bytes] of visualTemplate.files) write(relative, bytes);
write('src/game/MyGame.ts', (options.renderer === 'three' ? "import { createNative2D } from '@maverick/render3d';\n" : '') + gameSource.replace(defaultViewport, `width: ${options.width}, height: ${options.height}${options.renderer === 'three' ? ", renderer: 'external', native2D: createNative2D" : options.renderer === 'webgl2' ? ", renderer: 'webgl2'" : ''}`));
if (options.inputPreset !== 'keyboard') {
  const inputSource = fs.readFileSync(path.join(__dirname, '../template/src/game/InputPreset.ts'), 'utf8');
  write('src/game/InputPreset.ts', inputSource.replace("= 'keyboard';", `= '${options.inputPreset}';`));
}
write('tools/editor/index.html', fs.readFileSync(path.join(targetDir, 'tools/editor/index.html'), 'utf8').replace('__MAVERICK_PROJECT_ID__', JSON.stringify(project.projectId)));
write('index.html', fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8').replace(/mav028-build-20261129/g, path.basename(targetDir)));
write('package.json', json({
  name: projectName,
  version: '0.1.0', private: true, type: 'module',
  engines: { node: '^20.19.0 || >=22.12.0' },
  scripts: {
    dev: 'vite',
    'generate:project': 'node tools/project.cjs generate',
    'check:project': 'node tools/project.cjs check',
    'diagnose:project': 'node tools/project.cjs diagnose',
    'revision:project': 'node tools/project.cjs revision',
    'apply:project': 'node tools/project.cjs apply',
    'recover:project': 'node tools/project.cjs recover',
    'upgrade:project': 'node tools/project.cjs upgrade',
    build: `npm run check:project && tsc --noEmit && vite build --base=${options.basePath}`,
    preview: 'vite preview',
  },
  dependencies: options.renderer === 'three' ? { maverick: 'file:vendor/maverick-0.8.0.tgz', '@maverick/render3d': 'file:vendor/maverick-render3d-0.1.0-alpha.6.tgz' } : { maverick: '^0.8.0' },
  devDependencies: { typescript: '^5.0.4', vite: '^8.4.4' },
}));
write('maverick.project.json', json(project));
write('.gitignore', 'node_modules/\ndist/\n.artifacts/\n.maverick-transaction/\n.maverick-lock/\n');
write('src/generated/registerProject.ts', renderGenerated(project));
for (const relative of ['src/content/objects', 'src/content/systems', 'src/content/animations', 'src/content/audio', 'src/content/fonts', 'src/content/ui', 'src/content/maps', 'tests/unit', 'tests/browser', 'tools']) {
  fs.mkdirSync(path.join(targetDir, relative), { recursive: true });
}
fs.copyFileSync(path.join(__dirname, '../lib/project.cjs'), path.join(targetDir, 'tools/project.cjs'));
write('README.md', `# ${path.basename(targetDir)}

Run \`npm install\`, then \`npm run dev\` for local play. Run \`npm run build\` from this directory to create a distributable \`dist/index.html\`; \`npm run preview\` serves the built game.

The source of truth is \`maverick.project.json\` (schema v4). Code, data, and media for each resource type live together under \`src/content/<type>/\`. \`src/game/\` owns global composition; \`src/generated/\` is generated and must not be edited. \`startupSceneId\` selects the first scene to play. Run \`npm run check:project\` before building. Project operation bundles can be applied with \`npm run apply:project -- path/to/bundle.json\`; obtain the current revision with \`npm run revision:project\`. After an interrupted write, run \`npm run recover:project\`. While \`npm run dev\` is running, open \`/tools/editor/\` on the same Vite origin. The New Project page at \`/tools/editor/new-project.html\` can create another managed project in an empty user-granted folder. This hosted editor can open indexed scenes, export transactional scene/object/startup/map operations, and play saved scenes through this game's real classes. Open \`/tools/editor/sprite-studio.html\` to import PNG sprite frames and author per-frame regions and clips. Open \`/tools/editor/map-studio.html\` to paint managed orthogonal and isometric ground maps, then attach one to a scene. Open \`/tools/editor/audio-studio.html\` to import and preview PCM WAV cues. Open \`/tools/editor/font-studio.html\` to import TrueType fonts and named text styles. Open \`/tools/editor/ui-studio.html\` to author Canvas UI layouts and export checked bundles. Open /tools/editor/code-studio.html to edit authored TypeScript and create system scripts through checked bundles. Apply and reopen bundles before playing edits. Run npm run diagnose:project and click Load Diagnostics in Code Studio to inspect source-path failures.
`);

if (visualTemplate) {
  const readme = fs.readFileSync(path.join(targetDir, 'README.md'), 'utf8');
  write('README.md', readme.replace('schema v4', 'schema v6') +
    '\nThis visual game starter uses managed scenes, sprites, audio, UI and behavior rules. Open the Studios from the editor to change its title, stage, collisions, score and scene transition. The only TypeScript files are project composition and input bindings; gameplay rules live in checked behavior resources.\n');
}

console.log(`Created Maverick project in ${targetDir}`);
if (options.renderer === 'three') console.log('Copy both archives from npm run pack:native into the new project vendor/ folder before installing.');
console.log(`Next steps:\n  cd ${targetName}\n  npm install\n  npm run dev\n  npm run build`);
