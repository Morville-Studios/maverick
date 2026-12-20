import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const repo = process.env.MAVERICK_ROOT ? path.resolve(process.env.MAVERICK_ROOT) : path.dirname(fileURLToPath(import.meta.url));
const portal = path.join(repo, 'docs/tutorial');
const renderer = path.join(repo, 'packages/render3d');
const officeCard = `<article class="showcase-card" id="office-3d">
  <a class="showcase-thumb" href="/office" aria-label="Try Maverick Office demo"><img src="./examples/office3d/preview.png" alt="Maverick Office — Avatarium characters in a furnished 3D office" /></a>
  <div class="showcase-body"><h2>Maverick Office <span class="demo-badge">3D movement demo</span></h2>
  <p class="demo-desc">Control one character while four colleagues walk independently. This local demo uses Maverick's game loop and 3D renderer.</p>
  <div class="demo-tags"><span class="demo-tag">Game loop</span><span class="demo-tag">Avatarium</span><span class="demo-tag">3D renderer</span></div>
  <div class="demo-actions"><a class="btn btn-primary" href="/office">Try It →</a></div></div></article>\n    `;

const townCard = `<article class="showcase-card" id="vr-town">
  <a class="showcase-thumb" href="/town/" aria-label="Preview VR Town Square"><img src="./examples/town-preview.png" alt="Three Avatarium walkers, a fountain and bright teleport rings" /></a>
  <div class="showcase-body"><h2>VR Town Square <span class="demo-badge">VR headset</span></h2>
  <p class="demo-desc">Visit a sunny plaza. Wave to three residents, teleport between blue rings and pick up a golden ball. Use a mouse or enter VR on a compatible headset.</p>
  <div class="demo-tags"><span class="demo-tag">WebXR</span><span class="demo-tag">Desktop preview</span></div>
  <div class="demo-actions"><a class="btn btn-primary" href="/town/">Try It →</a></div></div></article>\n    `;

export function gallery(html) {
  return html.replace('<article class="showcase-card" id="basic">', `${officeCard}${townCard}<article class="showcase-card" id="basic">`);
}

function localExamples() {
  const building=new Map()

  const routes = new Map([
    ['/graphics.js',[path.join(repo,'examples/spatial/graphics.js'),'text/javascript']],
    ['/office', [path.join(repo, 'examples/office3d/index.html'), 'text/html; charset=utf-8']],
    ['/office.mjs', [path.join(repo, 'examples/office3d/office.mjs'), 'text/javascript; charset=utf-8']],
    ['/office-simulation.mjs', [path.join(repo, 'examples/office3d/simulation.mjs'), 'text/javascript; charset=utf-8']],
    ['/engine.js', [path.join(repo, 'dist/esm/index.js'), 'text/javascript; charset=utf-8']],
    ['/three.module.js', [path.join(renderer, 'node_modules/three/build/three.module.js'), 'text/javascript; charset=utf-8']],
    ['/three.core.js', [path.join(renderer, 'node_modules/three/build/three.core.js'), 'text/javascript; charset=utf-8']],
  ]);
  for (const name of ['index', 'scene', 'actors', 'preflight', 'live', 'studio', 'character', 'navigation', 'passes','effects','native2d']) routes.set(`/dist/${name}.js`, [path.join(renderer, `dist/${name}.js`), 'text/javascript; charset=utf-8']);
  routes.set('/packages/render3d/dist/character.js', [path.join(renderer, 'dist/character.js'), 'text/javascript; charset=utf-8']);
  routes.set('/packages/render3d/dist/navigation.js', [path.join(renderer, 'dist/navigation.js'), 'text/javascript; charset=utf-8']);
  for (const name of ['loaders/GLTFLoader', 'utils/BufferGeometryUtils', 'utils/SkeletonUtils']) routes.set(`/addons/${name}.js`, [path.join(renderer, `node_modules/three/examples/jsm/${name}.js`), 'text/javascript; charset=utf-8']);
  for (const id of ['rowan', 'amara']) routes.set(`/${id}.glb`, [path.join(repo, `tools/benchmarks/3d-0/data/${id}.glb`), 'model/gltf-binary']);
  return {
    name: 'maverick-local-examples',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const pathname = new URL(request.url ?? '/', 'http://localhost').pathname;
        if (!['GET', 'HEAD'].includes(request.method ?? '')) return next();
        if (pathname === '/examples' || pathname === '/examples/') { response.writeHead(302, { Location: '/examples.html' }); response.end(); return; }
        if (pathname === '/examples.html') {
          try {
            const html = await readFile(path.join(portal, 'examples.html'), 'utf8');
            const page = gallery(html);
            const transformed = await server.transformIndexHtml('/examples.html', page);
            response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
            response.end(request.method === 'HEAD' ? undefined : transformed);
          } catch (error) { next(error); }
          return;
        }
        const demo = pathname.split('/')[1];
        const spatial = demo === 'town' || demo === 'cinema';
        if (spatial && pathname === '/'+demo) { response.writeHead(302, {Location:'/'+demo+'/'}); response.end(); return; }
        if (spatial) {
          const file = pathname.slice(demo.length+2) || 'index.html';
          if (!/^(index\.html|(?:amara|rowan)\.glb|assets\/[\w.-]+\.js|LICENSE\.txt)$/.test(file)) return next();
          try {
            const {bundle,output} = await import('./examples/spatial/build.mjs');
            if(!building.has(demo)) building.set(demo,bundle(demo).catch(error=>{building.delete(demo);throw error}));
            await building.get(demo);
            const data = await readFile(path.join(output,demo,file));
            const type = {'.glb':'model/gltf-binary','.js':'text/javascript','.html':'text/html','.txt':'text/plain'}[path.extname(file)];
            response.writeHead(200, {'Content-Type':type,'Cache-Control':'no-cache'});
            response.end(request.method==='HEAD'?undefined:data);
          } catch(error) {
            console.error(error);
            response.writeHead(503, {'Content-Type':'text/plain'});
            response.end('Prepare Office GLBs and run npm --prefix examples/spatial run build:town. See examples/spatial/README.md.');
          }
          return;
        }
        const route = routes.get(pathname);
        if (!route) return next();
        try {
          const bytes = await readFile(route[0]);
          response.writeHead(200, { 'Content-Type': route[1], 'Cache-Control': 'no-store' });
          response.end(request.method === 'HEAD' ? undefined : bytes);
        } catch (error) {
          if (error.code !== 'ENOENT') return next(error);
          response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('This local 3D asset is missing. Follow examples/office3d/README.md to build the renderer and generate character fixtures.');
        }
      });
    },
  };
}

export default defineConfig({ root: portal, cacheDir: path.join(path.dirname(fileURLToPath(import.meta.url)), 'node_modules/.vite-portal'), plugins: [localExamples()], server: { https: process.env.TOWN_CERT && process.env.TOWN_KEY ? {cert:process.env.TOWN_CERT,key:process.env.TOWN_KEY} : undefined, host: '127.0.0.1', port: 5173, fs: { allow: [repo] } } });
