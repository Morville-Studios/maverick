#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { renderGenerated } = require('../lib/project.cjs');

const targetName = process.argv[2] || 'my-maverick-game';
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
    else write(next, fs.readFileSync(path.join(directory, entry.name)));
  }
}

const projectName = path.basename(targetDir).toLowerCase().replace(/[^a-z0-9-]+/g, '-');
const project = {
  schemaVersion: 1,
  projectId: projectName.replace(/^[^a-z]+/, 'game-'),
  resources: [
    { kind: 'scene', id: 'starter', script: 'src/content/scenes/StarterScene.ts', export: 'StarterScene' },
    { kind: 'spritesheet', id: 'marker', data: 'src/content/spritesheets/marker.json', asset: 'src/content/spritesheets/marker.png' },
  ],
};

copyTemplate(path.join(__dirname, '../template'));
write('index.html', fs.readFileSync(path.join(targetDir, 'index.html'), 'utf8').replace(/mav028-build-20261129/g, path.basename(targetDir)));
write('package.json', json({
  name: projectName,
  version: '0.1.0', private: true, type: 'module',
  scripts: {
    dev: 'vite',
    'generate:project': 'node tools/project.cjs generate',
    'check:project': 'node tools/project.cjs check',
    'revision:project': 'node tools/project.cjs revision',
    'apply:project': 'node tools/project.cjs apply',
    'recover:project': 'node tools/project.cjs recover',
    build: 'npm run check:project && tsc --noEmit && vite build --base=./',
    preview: 'vite preview',
  },
  dependencies: { maverick: '^0.8.0' },
  devDependencies: { typescript: '^5.0.4', vite: '^5.4.0' },
}));
write('maverick.project.json', json(project));
write('.gitignore', 'node_modules/\ndist/\n.maverick-transaction/\n.maverick-lock/\n');
write('src/generated/registerProject.ts', renderGenerated(project));
for (const relative of ['src/content/objects', 'src/content/systems', 'src/content/animations', 'src/content/audio', 'src/content/fonts', 'src/content/ui', 'tests/unit', 'tests/browser', 'tools']) {
  fs.mkdirSync(path.join(targetDir, relative), { recursive: true });
}
fs.copyFileSync(path.join(__dirname, '../lib/project.cjs'), path.join(targetDir, 'tools/project.cjs'));
write('README.md', `# ${path.basename(targetDir)}

Run \`npm install\`, then \`npm run dev\` for local play. Run \`npm run build\` from this directory to create a distributable \`dist/index.html\`; \`npm run preview\` serves the built game.

The source of truth is \`maverick.project.json\`. Code, data, and media for each resource type live together under \`src/content/<type>/\`. \`src/game/\` owns global composition; \`src/generated/\` is generated and must not be edited. Run \`npm run check:project\` before building. Project operation bundles can be applied with \`npm run apply:project -- path/to/bundle.json\`; obtain the current revision with \`npm run revision:project\`. After an interrupted write, run \`npm run recover:project\`. The visual editor is planned; its project operations will use the same index and paths.
`);

console.log(`Created Maverick project in ${targetDir}`);
console.log(`Next steps:\n  cd ${targetName}\n  npm install\n  npm run dev\n  npm run build`);
