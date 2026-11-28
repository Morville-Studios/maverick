#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const targetName = process.argv[2] || 'my-maverick-game';
const targetDir = path.resolve(process.cwd(), targetName);

if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
  console.error(`Directory "${targetName}" already exists and is not empty.`);
  process.exit(1);
}

fs.mkdirSync(path.join(targetDir, 'src'), { recursive: true });

fs.writeFileSync(
  path.join(targetDir, 'package.json'),
  JSON.stringify(
    {
      name: path.basename(targetDir),
      version: '0.1.0',
      private: true,
      type: 'module',
      scripts: {
        dev: 'vite',
        build: 'tsc && vite build',
        preview: 'vite preview',
      },
      dependencies: {
        maverick: '^0.6.0',
      },
      devDependencies: {
        typescript: '^5.0.4',
        vite: '^5.4.0',
      },
    },
    null,
    2
  ) + '\n'
);

fs.writeFileSync(
  path.join(targetDir, 'tsconfig.json'),
  JSON.stringify(
    {
      compilerOptions: {
        target: 'ES2020',
        module: 'ESNext',
        moduleResolution: 'bundler',
        strict: true,
        skipLibCheck: true,
      },
      include: ['src'],
    },
    null,
    2
  ) + '\n'
);

fs.writeFileSync(
  path.join(targetDir, 'index.html'),
  `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${path.basename(targetDir)} — Maverick Game Engine™</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #070b12; }
    canvas { border: 1px solid #1e293b; border-radius: 8px; }
  </style>
</head>
<body>
  <div id="game-root"></div>
  <script type="module" src="/src/main.ts"></script>
</body>
</html>
`
);

fs.writeFileSync(
  path.join(targetDir, 'src', 'main.ts'),
  `import { Game, type SystemPerformance } from 'maverick';

class StarterGame extends Game {
  private t = 0;

  onReady(): void {
    this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
    this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
  }

  onUpdate(dt: number): void {
    this.t += dt;
  }

  onDraw(_dt: number, perf: SystemPerformance): void {
    this.Viewport.clear();
    const x = 320 + Math.cos(this.t * 2) * 120;
    this.Viewport.drawCircle(x, 180, 18, '#00d4ff', '#ffffff', 2);
    this.Viewport.drawText(\`Maverick 0.6.0 (\${perf.fps} FPS)\`, { x: 20, y: 24 }, {
      family: 'sans-serif',
      size: '16px',
      color: '#f8fafc',
    });
  }
}

const root = document.getElementById('game-root');
if (root) {
  new StarterGame({
    name: 'StarterGame',
    viewport: { width: 640, height: 360, bgColor: '#0f172a', showPerfStats: true },
  }).mount(root);
}
`
);

console.log(`Created Maverick Game Engine™ project in ${targetDir}`);
console.log(`Next steps:\n  cd ${targetName}\n  npm install\n  npm run dev`);
