import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const project = path.resolve(process.argv[2] ?? '');
const expectedWidth = Number(process.argv[3] ?? 960), expectedHeight = Number(process.argv[4] ?? 540);
const checkTransition = !['--no-transition', '--expect-advanced-ui', '--expect-visual-starter'].includes(process.argv[5]);
const expectVisualStarter = process.argv[5] === '--expect-visual-starter';
const expectMixedScore = process.argv[5] === '--expect-mixed-score';
const expectRightScore = process.argv[5] === '--expect-right-score';
const expectAudio = process.argv[5] === '--expect-audio';
const expectAdvancedUi = process.argv[5] === '--expect-advanced-ui';
const expectTimeline = process.argv[5] === '--expect-timeline';
const expectCombat = process.argv[5] === '--expect-combat';
const expectIsometric = process.argv[5] === '--expect-isometric';
if (!project.startsWith(path.join(repo, '.artifacts') + path.sep) || !fs.existsSync(path.join(project, 'dist', 'index.html'))) {
  throw new Error('Pass a built wizard project under .artifacts.');
}
const dist = path.join(project, 'dist');
const server = http.createServer((request, response) => {
  const pathname = new URL(request.url, 'http://localhost').pathname;
  if (!pathname.startsWith('/games/demo/')) { response.writeHead(404).end(); return; }
  const relative = pathname.slice('/games/demo/'.length) || 'index.html';
  const file = path.resolve(dist, relative);
  if (!file.startsWith(dist + path.sep)) { response.writeHead(403).end(); return; }
  try {
    response.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' }[path.extname(file)] ?? 'application/octet-stream');
    response.end(fs.readFileSync(file));
  } catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(4199, '127.0.0.1', resolve));
const browserRoot = path.join(process.env.USERPROFILE ?? '', 'AppData', 'Local', 'ms-playwright');
const browserVersion = fs.readdirSync(browserRoot).filter(name => name.startsWith('chromium_headless_shell-')).sort().at(-1);
const browserPath = process.env.MAVERICK_CHROMIUM_PATH ?? path.join(browserRoot, browserVersion, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const browser = spawn(browserPath, ['--no-sandbox', '--disable-gpu', '--no-proxy-server', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--remote-debugging-port=9233',
  `--user-data-dir=${path.join(repo, '.artifacts', `built-wizard-chromium-${process.pid}`)}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
let browserErrors = '';
browser.stderr.on('data', chunk => { browserErrors += chunk.toString(); });
let targets;
for (let attempt = 0; attempt < 100; attempt++) {
  try { targets = await (await fetch('http://127.0.0.1:9233/json')).json(); break; }
  catch { if (browser.exitCode !== null) break; await new Promise(resolve => setTimeout(resolve, 100)); }
}
if (!targets) { browser.kill(); server.close(); throw new Error(`Headless browser did not start: ${browserErrors.slice(-800)}`); }
const target = targets.find(item => item.type === 'page');
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let serial = 0;
const pending = new Map(), errors = [];
socket.onmessage = event => {
  const message = JSON.parse(event.data);
  if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
};
function send(method, params = {}) { return new Promise(resolve => { const id = ++serial; pending.set(id, resolve); socket.send(JSON.stringify({ id, method, params })); }); }
async function evaluate(expression) {
  const response = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (response.result?.exceptionDetails) throw new Error(response.result.exceptionDetails.exception?.description ?? response.result.exceptionDetails.text);
  return response.result?.result?.value;
}
try {
  await send('Runtime.enable'); await send('Page.enable');
  if (expectVisualStarter) await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { window.__qaDrawnText = []; window.__qaWebAudioStarts = 0; const fill = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (...args) { window.__qaDrawnText.push(String(args[0])); if (window.__qaDrawnText.length > 400) window.__qaDrawnText.splice(0, 200); return fill.apply(this, args); }; const start = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...args) { window.__qaWebAudioStarts++; return start.apply(this, args); }; })();` });
  if (expectAudio) await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { window.__qaAudioStarts = 0; window.__qaWebAudioStarts = 0; const sourceStart = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...args) { window.__qaAudioStarts++; window.__qaWebAudioStarts++; return sourceStart.apply(this, args); }; const mediaPlay = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...args) { window.__qaAudioStarts++; return mediaPlay.apply(this, args); }; })();` });
  if (expectAdvancedUi) await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { window.__qaSkinDraws = 0; const draw = CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage = function (...args) { if (args.length === 9 && args[1] === 0 && args[2] === 0 && args[3] === 4 && args[4] === 4 && args[5] === 300 && args[6] === 20) window.__qaSkinDraws++; return draw.apply(this, args); }; })();` });
  await send('Page.navigate', { url: 'http://127.0.0.1:4199/games/demo/' });
  await new Promise(resolve => setTimeout(resolve, 600));
  let page;
  for (let attempt = 0; attempt < 100; attempt++) {
    page = await evaluate(`({ url: location.href, title: document.title, canvas: Boolean(document.querySelector('canvas')),
      width: document.querySelector('canvas')?.width, height: document.querySelector('canvas')?.height,
      script: document.querySelector('script[type="module"]')?.getAttribute('src'),
      resources: performance.getEntriesByType('resource').map(item => item.name).filter(name => name.includes('/assets/')) })`);
    if (page?.canvas) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  assert.equal(page?.canvas, true, JSON.stringify(page));
  assert.equal(page.width, expectedWidth); assert.equal(page.height, expectedHeight);
  assert.ok(page.resources.some(name => name.includes('/games/demo/assets/')), JSON.stringify(page));
  assert.deepEqual(errors, []);
  let visualStarter;
  if (expectVisualStarter) {
    const hasText = value => evaluate(`window.__qaDrawnText.some(text => text.includes(${JSON.stringify(value)}))`);
    for (let i = 0; i < 30 && !(await hasText('Begin adventure')); i++) await new Promise(resolve => setTimeout(resolve, 100));
    assert.ok(await hasText('Begin adventure'), JSON.stringify(await evaluate('window.__qaDrawnText')));
    const click = async (x, y) => {
      const point = await evaluate(`(() => { const c = document.querySelector('canvas'), r = c.getBoundingClientRect(); return { x: r.left + ${x} * r.width / c.width, y: r.top + ${y} * r.height / c.height }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
    };
    const key = async (name, code, vk, duration = 100) => {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
      await new Promise(resolve => setTimeout(resolve, duration));
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk });
    };
    await click(100, 60);
    await new Promise(resolve => setTimeout(resolve, 300));
    await key('ArrowUp', 'ArrowUp', 38);
    await new Promise(resolve => setTimeout(resolve, 400));
    assert.ok(await evaluate('window.__qaWebAudioStarts > 0'), 'Visual starter jump must play its managed WAV.');
    await key('ArrowRight', 'ArrowRight', 39, 550);
    await key('Enter', 'Enter', 13);
    await new Promise(resolve => setTimeout(resolve, 300));
    visualStarter = await evaluate('({ text: window.__qaDrawnText.slice(-80), audioStarts: window.__qaWebAudioStarts })');
    assert.ok(await hasText('Score: 10'), JSON.stringify(visualStarter));
    await click(45, 60);
    await new Promise(resolve => setTimeout(resolve, 150));
    visualStarter.saveKeys = await evaluate('Object.keys(localStorage).filter(key => key.includes("slot-1"))');
    assert.ok(visualStarter.saveKeys.length > 0, JSON.stringify(visualStarter));
    await click(250, 60);
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.ok(await hasText('Stage complete'), JSON.stringify(await evaluate('window.__qaDrawnText.slice(-80)')));
    visualStarter.results = true;
    assert.deepEqual(errors, []);
  }
  let advancedUi;
  if (expectAdvancedUi) {
    for (let i = 0; i < 30 && !(await evaluate('window.__qaSkinDraws > 0')); i++) await new Promise(resolve => setTimeout(resolve, 100));
    advancedUi = await evaluate(`(() => { const game = window.__qaGame; const scroll = game.UI.get('title-ui/list'); const dialog = game.UI.get('title-ui/dialog'); game.UI.setFocus(scroll); game.UI.handleKeyDown('PageDown'); return { skinDraws: window.__qaSkinDraws, scrollY: scroll.ScrollY, dialogText: dialog.VisibleText, scene: game.Scenes.Current?.Id }; })()`);
    assert.ok(advancedUi.skinDraws > 0, JSON.stringify(advancedUi));
    assert.ok(advancedUi.scrollY > 0, JSON.stringify(advancedUi));
    assert.equal(advancedUi.scene, 'title');
    await evaluate(`(() => { const game = window.__qaGame; game.UI.setFocus(game.UI.get('title-ui/dialog')); game.UI.handleKeyDown('Enter'); })()`);
    await new Promise(resolve => setTimeout(resolve, 300));
    assert.equal(await evaluate('window.__qaGame?.Scenes.Current?.Id'), 'play');
    assert.deepEqual(errors, []);
  }
  if (expectAudio) {
    await evaluate(`document.querySelector('canvas').focus()`);
    const titlePoint = await evaluate(`(() => { const rect = document.querySelector('canvas').getBoundingClientRect(); return { x: rect.left + 100, y: rect.top + 60 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...titlePoint, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...titlePoint, button: 'left', clickCount: 1 });
    await new Promise(resolve => setTimeout(resolve, 250));
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38, nativeVirtualKeyCode: 38 });
    await new Promise(resolve => setTimeout(resolve, 120));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38, nativeVirtualKeyCode: 38 });
    await new Promise(resolve => setTimeout(resolve, 800));
    assert.ok(await evaluate('window.__qaWebAudioStarts > 0'), `Built visual sound action must use decoded Web Audio for spatial routing: ${JSON.stringify(await evaluate('({ starts: window.__qaAudioStarts, webAudioStarts: window.__qaWebAudioStarts, scene: window.__qaGame?.Scenes.Current?.Id, resources: performance.getEntriesByType("resource").map(item => item.name).filter(name => name.includes(".wav")) })'))}`);
    assert.deepEqual(errors, []);
  }
  let titleFrame;
  if (checkTransition) {
    titleFrame = (await send('Page.captureScreenshot', { format: 'png' })).result?.data;
    await evaluate(`document.querySelector('canvas').focus()`);
    await evaluate(`window.__qaKeys = []; document.querySelector('canvas').addEventListener('keydown', event => window.__qaKeys.push(event.key))`);
    const focusPoint = await evaluate(`(() => { const rect = document.querySelector('canvas').getBoundingClientRect(); return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...focusPoint, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...focusPoint, button: 'left', clickCount: 1 });
    const testKey = expectRightScore ? { key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 } : { key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 };
    await send('Input.dispatchKeyEvent', { type: 'keyDown', ...testKey });
    await new Promise(resolve => setTimeout(resolve, 200));
    var duringKey = await evaluate(`(() => { const game = window.__qaGame; return game ? { pressed: game.Input.isActionPressed('confirm'), edge: game.Input.isActionJustPressed('confirm'), score: game.Scenes.get('starter')?.getVisualBehavior('mixed-rules')?.get('score') } : null; })()`);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...testKey });
    await new Promise(resolve => setTimeout(resolve, 1100));
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (shot.result?.data) fs.writeFileSync(path.join(repo, '.artifacts', checkTransition ? 'wizard-built-game.png' : 'ide-exported-game.png'), Buffer.from(shot.result.data, 'base64'));
  if (checkTransition) assert.ok(shot.result?.data && shot.result.data !== titleFrame, `Confirm should change the visible scene; diagnostic=${JSON.stringify(await evaluate('({ focus: document.activeElement?.tagName, visible: document.visibilityState, keys: window.__qaKeys })'))}`);
  let timeline;
  if (expectTimeline || expectCombat || expectIsometric) {
    if (await evaluate('window.__qaGame?.Scenes.Current?.Id') === 'title') {
      const start = await evaluate(`(() => { const rect = document.querySelector('canvas').getBoundingClientRect(); return { x: rect.left + 100, y: rect.top + 60 }; })()`);
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...start, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...start, button: 'left', clickCount: 1 });
      await new Promise(resolve => setTimeout(resolve, 250));
    }
    assert.equal(await evaluate('window.__qaGame?.Scenes.Current?.Id'), 'play');
  }
  if (expectTimeline) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38, nativeVirtualKeyCode: 38 });
    await new Promise(resolve => setTimeout(resolve, 400));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowUp', code: 'ArrowUp', windowsVirtualKeyCode: 38, nativeVirtualKeyCode: 38 });
    timeline = await evaluate(`(() => { const scene = window.__qaGame?.Scenes.Current; return {
      x: scene?.Elements.get('hero').Config.pos.x, score: scene?.getVisualBehavior('movement')?.get('score'), scene: scene?.Id,
    }; })()`);
    assert.equal(timeline.scene, 'play'); assert.ok(timeline.x >= 90 && timeline.x <= 124, JSON.stringify(timeline));
    assert.equal(timeline.score, 7, JSON.stringify(timeline));
    assert.deepEqual(errors, []);
  }
  let combat;
  if (expectCombat) {
    const point = await evaluate(`(() => { const rect = document.querySelector('canvas').getBoundingClientRect(); return { x: rect.left + 250, y: rect.top + 63 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...point, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...point, button: 'left', clickCount: 1 });
    await new Promise(resolve => setTimeout(resolve, 160));
    const early = await evaluate(`(() => { const behavior = window.__qaGame.Scenes.Current.getVisualBehavior('movement'); return {
      health: behavior.get('enemy-health'), ready: behavior.get('attack-ready'), ai: behavior.get('ai-phase'), score: behavior.get('score'),
    }; })()`);
    await new Promise(resolve => setTimeout(resolve, 450));
    const late = await evaluate(`(() => { const behavior = window.__qaGame.Scenes.Current.getVisualBehavior('movement'); return {
      health: behavior.get('enemy-health'), ready: behavior.get('attack-ready'), ai: behavior.get('ai-phase'), score: behavior.get('score'),
    }; })()`);
    assert.equal(early.ready, false, JSON.stringify(early)); assert.equal(late.ready, true, JSON.stringify(late));
    assert.equal(late.ai, 'alert', JSON.stringify(late)); assert.ok(late.score >= 7, JSON.stringify(late));
    const pausePoint = { x: point.x + 100, y: point.y };
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...pausePoint, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...pausePoint, button: 'left', clickCount: 1 });
    await new Promise(resolve => setTimeout(resolve, 180));
    const paused = await evaluate('window.__qaGame.Scenes.Current?.Id');
    assert.equal(paused, 'pause');
    const resumePoint = { x: point.x - 150, y: point.y };
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...resumePoint, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...resumePoint, button: 'left', clickCount: 1 });
    await new Promise(resolve => setTimeout(resolve, 180));
    assert.equal(await evaluate('window.__qaGame.Scenes.Current?.Id'), 'play');
    combat = { early, late, paused, resumed: 'play' };
    assert.deepEqual(errors, []);
  }
  let isometric;
  if (expectIsometric) {
    const mapPoint = await evaluate(`(() => { const rect = document.querySelector('canvas').getBoundingClientRect(); return { x: rect.left + 450, y: rect.top + 63 }; })()`);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...mapPoint, button: 'left', clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...mapPoint, button: 'left', clickCount: 1 });
    await new Promise(resolve => setTimeout(resolve, 180));
    assert.equal(await evaluate('window.__qaGame.Scenes.Current?.Id'), 'market');
    const before = await evaluate(`(() => { const scene = window.__qaGame.Scenes.Current; return {
      placement: scene.Elements.get('hero').Config.gridPlacement, canInteract: scene.canInteractGrid('hero', 'store'),
      map: scene.Map?.Id, supplies: scene.getVisualBehavior('market-rules').get('supplies'),
    }; })()`);
    assert.equal(before.canInteract, false, JSON.stringify(before));
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
    await new Promise(resolve => setTimeout(resolve, 90));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39, nativeVirtualKeyCode: 39 });
    const stepped = await evaluate(`(() => { const scene = window.__qaGame.Scenes.Current; return {
      placement: scene.Elements.get('hero').Config.gridPlacement, canInteract: scene.canInteractGrid('hero', 'store'),
      pos: scene.Elements.get('hero').Config.pos, expected: scene.Map.groundAnchor(2, 2),
    }; })()`);
    assert.deepEqual(stepped.placement, { col: 2, row: 2, quarterTurns: 0 });
    assert.equal(stepped.canInteract, true); assert.deepEqual(stepped.pos, stepped.expected);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await new Promise(resolve => setTimeout(resolve, 90));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 });
    await new Promise(resolve => setTimeout(resolve, 330));
    const supplies = await evaluate(`window.__qaGame.Scenes.Current.getVisualBehavior('market-rules').get('supplies')`);
    assert.equal(supplies, 2);
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40, nativeVirtualKeyCode: 40 });
    await new Promise(resolve => setTimeout(resolve, 90));
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40, nativeVirtualKeyCode: 40 });
    assert.equal(await evaluate('window.__qaGame.Scenes.Current?.Id'), 'next');
    const exitSave = await evaluate(`JSON.parse(localStorage.getItem('visual-v6-qa:save:market/market-rules/market-slot') || 'null')?.data?.variables?.supplies`);
    assert.equal(exitSave, 2, 'scene exit rule saved inventory before transition completed');
    isometric = { before, stepped, supplies, exitSave, scene: 'next' };
    assert.deepEqual(errors, []);
  }
  if (expectMixedScore) assert.equal(duringKey?.score, 5, `Mixed code/visual rule did not award score: ${JSON.stringify(duringKey)}`);
  if (expectRightScore) assert.equal(duringKey?.score, 5, `Code Studio wired input did not award score: ${JSON.stringify(duringKey)}`);
  console.log(JSON.stringify({ page, visualStarter, advancedUi, timeline, combat, isometric, interaction: checkTransition ? await evaluate('({ focus: document.activeElement?.tagName, keys: window.__qaKeys, score: window.__qaGame?.Scenes.get("starter")?.getVisualBehavior("mixed-rules")?.get("score") })') : undefined, audioStarts: expectAudio ? await evaluate('window.__qaAudioStarts') : undefined, webAudioStarts: expectAudio ? await evaluate('window.__qaWebAudioStarts') : undefined, duringKey, errors }));
} finally { socket.close(); browser.kill(); server.close(); }
