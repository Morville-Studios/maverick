let playDebugCanvas = null;
let playDrawMs = null;
let restorePlayDraw = null;

export function disposeInspector() {
  restorePlayDraw?.();
  restorePlayDraw = null;
  playDebugCanvas?.remove();
  playDebugCanvas = null;
}

function renderCollisionOverlay(game, playRoot) {
  const source = game.Viewport.Canvas;
  if (!source || !document.getElementById('play-collisions').checked) {
    playDebugCanvas?.remove(); playDebugCanvas = null;
    return;
  }
  if (!playDebugCanvas) {
    playDebugCanvas = document.createElement('canvas');
    playDebugCanvas.id = 'play-collision-overlay';
    Object.assign(playDebugCanvas.style, { position: 'absolute', pointerEvents: 'none', background: 'transparent', border: '0', borderRadius: '0', maxWidth: 'none', height: 'auto', zIndex: '10' });
    playRoot.style.position = 'relative';
    playRoot.appendChild(playDebugCanvas);
  }
  const width = game.Viewport.Config.width, height = game.Viewport.Config.height;
  if (playDebugCanvas.width !== width || playDebugCanvas.height !== height) { playDebugCanvas.width = width; playDebugCanvas.height = height; }
  const rootBox = playRoot.getBoundingClientRect(), sourceBox = source.getBoundingClientRect();
  Object.assign(playDebugCanvas.style, { left: `${sourceBox.left - rootBox.left}px`, top: `${sourceBox.top - rootBox.top}px`, width: `${sourceBox.width}px`, height: `${sourceBox.height}px` });
  const ctx = playDebugCanvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);
  const scene = game.Scenes.Current;
  const camera = scene?.Camera;
  const elements = scene?.Elements.All ?? game.Elements.All;
  let count = 0;
  for (const element of elements) {
    const collision = element.Config.collisions;
    if (!collision?.Active) continue;
    for (const box of collision.Boxes) {
      if (++count > 500) return;
      const corners = [{ x: box.XPos, y: box.YPos }, { x: box.X2Pos, y: box.YPos }, { x: box.X2Pos, y: box.Y2Pos }, { x: box.XPos, y: box.Y2Pos }]
        .map(point => camera ? camera.worldToScreen(point) : point);
      ctx.beginPath(); ctx.moveTo(corners[0].x, corners[0].y);
      for (const corner of corners.slice(1)) ctx.lineTo(corner.x, corner.y);
      ctx.closePath(); ctx.fillStyle = 'rgba(239,68,68,.18)'; ctx.fill();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
}
export function attachPlayDraw(game) {
  restorePlayDraw?.();
  const original = game.onDraw;
  game.onDraw = function (...args) { const start = performance.now(); try { return original.apply(this, args); } finally { playDrawMs = performance.now() - start; } };
  restorePlayDraw = () => { game.onDraw = original; playDrawMs = null; };
}
export function drawInspector({ game, playRoot, sourceHit, loadingSnapshot, playTrace, playProfiler, managedProject, playSourceLines }) {
  const output = document.getElementById('play-inspector');
  const current = game?.Scenes.Current;
  if (!game) { output.textContent = 'Start Play to inspect the active scene.'; document.getElementById('play-profile').replaceChildren(); return; }
  const lines = [`Game: ${game.Config.name}`, `Scene: ${current?.Id ?? 'none'}`, `Input focus: ${game.IsFocused ? 'yes' : 'no'}`];
  if (sourceHit) lines.push('Before ' + sourceHit.path + ':' + sourceHit.line, ...sourceHit.locals);
  if (loadingSnapshot) {
    const {phase,stage,completed,total,error} = loadingSnapshot;
    lines.push('Load: ' + phase + ' ' + (stage ?? '') + ' ' + completed + '/' + total + (error?.assetId ? ' ' + error.assetId : ''));
  }
  if (current?.Map) lines.push(`Map: ${current.Map.Id} ${current.Map.Columns}×${current.Map.Rows}`);
  if (playDrawMs !== null) lines.push(`Last draw: ${playDrawMs.toFixed(2)} ms`);
  const heap = performance.memory?.usedJSHeapSize;
  lines.push(`JS heap: ${Number.isFinite(heap) ? (heap / 1048576).toFixed(1) + ' MiB' : 'unavailable in this browser'}`);
  const actions = game.Input.getActionStates();
  lines.push(`Input actions: ${actions.length ? actions.map(item => `${item.action}=${item.pressed ? 'held' : 'up'}${item.justPressed ? '↑' : item.justReleased ? '↓' : ''}`).join(', ') : 'none bound'}`);
  const camera = current?.Camera;
  if (camera) lines.push(`Camera: (${camera.x.toFixed(1)}, ${camera.y.toFixed(1)}) zoom ${camera.zoom.toFixed(2)} rotation ${camera.rotation.toFixed(2)}`);
  const elements = current?.Elements.All ?? game.Elements.All;
  lines.push(`Objects: ${elements.length}`);
  for (const item of elements.slice(0, 100)) {
    const pos = item.getWorldPosition();
    let state = '';
    try { state = JSON.stringify(item.State); } catch { state = '[unavailable]'; }
    lines.push(`${item.Config.name} : ${item.Config.type} @ (${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})${item.Config.parent ? ` parent ${item.Config.parent}` : ''}`);
    if (state && state !== '{}') lines.push(`  state ${state.slice(0, 240)}`);
  }
  if (elements.length > 100) lines.push(`… ${elements.length - 100} more objects`);
  if (playTrace.length) lines.push('Recent behavior rules:', ...playTrace);
  output.textContent = lines.join('\n');
  if (sourceHit) {
    const link = document.createElement('a');
    link.href = './code-studio.html?path=' + encodeURIComponent(sourceHit.path) + '&line=' + sourceHit.line;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Open paused line in Code Studio';
    output.prepend(link, '\n');
  }
  const profile = document.getElementById('play-profile'); profile.replaceChildren();
  for (const item of playProfiler?.report({ detailed: true }) ?? []) {
    const row = document.createElement('div'); row.textContent = `${item.label}: self ${item.self.toFixed(2)} ms, avg ${item.average.toFixed(2)} ms, p95 ${item.p95.toFixed(2)} ms, max ${item.maximum.toFixed(2)} ms (${item.count} samples)`;
    const match = /^scene:([^ ]+) /.exec(item.label);
    const script = match && managedProject?.index.resources.find(resource => resource.kind === 'scene' && resource.id === match[1])?.script;
    if (script) { const link = document.createElement('a'); const method = item.label.endsWith(' update') ? 'update' : 'draw'; const line = playSourceLines.get(`${match[1]}:${method}`); link.href = `./code-studio.html?path=${encodeURIComponent(script)}${line ? `&line=${line}` : ''}`; link.textContent = ' Open source'; row.append(link); }
    profile.append(row);
  }
  renderCollisionOverlay(game, playRoot);
}
