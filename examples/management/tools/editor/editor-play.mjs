import { attachPlayDraw, drawInspector, disposeInspector } from './play-inspector.mjs';
import { attachPlayProfiler } from './play-profiler.mjs';
import { attachSceneBreakpoints } from './play-breakpoints.mjs';
import { openBreakpointState } from './play-breakpoint-state.mjs';

export function bindPlay(state, {
  Game, SceneSerializer, canvas, playRoot, statusEl, tileData, TILE_SIZE, COLS, ROWS,
  hydrateEditorScene, showProjectError, hasUnsavedManagedEdits,
}) {
  let activePlayGame = null;
  let playInspectorTimer = null;
  let playTrace = [];
  let playTraceRestorers = [];
  let playTraceChannel = null;
  let playProfiler = null;
  let restorePlayBreakpoints = null;
  let sourceHit = null;
  let playStepping = false;
  let breakpointState = null;
  const playSourceLines = new Map();
  async function indexPlaySource(project, scenes) {
    playSourceLines.clear();
    for (const scene of scenes) {
      const script = project?.index.resources.find(item => item.kind === 'scene' && item.id === scene.Id)?.script;
      if (!script) continue;
      try {
        const parts = script.split('/'); let folder = project.directory;
        for (const part of parts.slice(0, -1)) folder = await folder.getDirectoryHandle(part);
        const source = await (await (await folder.getFileHandle(parts.at(-1))).getFile()).text();
        const lines = source.split('\n');
        for (const method of ['update', 'draw']) {
          const name = method === 'update' ? 'onUpdate' : 'onDraw';
          const line = lines.findIndex(value => new RegExp(`\\b${name}\\s*\\(`).test(value));
          if (line >= 0) playSourceLines.set(`${scene.Id}:${method}`, line + 1);
        }
      } catch { /* Source links remain available without a line number. */ }
    }
  }
  function detachPlayTrace() {
    for (const restore of playTraceRestorers.splice(0)) restore();
    playTraceChannel?.close(); playTraceChannel = null;
    playTrace = [];
  }
  function attachPlayTrace(game, project) {
    detachPlayTrace();
    if (typeof BroadcastChannel === 'function') playTraceChannel = new BroadcastChannel(`maverick-play-trace:${project.index.projectId}`);
    const attached = new Set();
    const behaviorIds = project.index.resources.filter(item => item.kind === 'behavior').map(item => item.id);
    const watch = (runner, label) => {
      if (!runner || attached.has(runner)) return;
      attached.add(runner);
      const previous = runner.onTrace;
      runner.onTrace = (ruleId, event) => {
        previous?.(ruleId, event);
        playTrace.push(`${label}/${ruleId} ← ${event.kind}${event.kind === 'input' ? ':' + event.action + ':' + event.phase : event.kind === 'signal' ? ':' + event.id : ''}`);
        if (playTrace.length > 20) playTrace.shift();
        playTraceChannel?.postMessage({ projectId: project.index.projectId, behaviorId: label.split('/').at(-1), ruleId, eventKind: event.kind });
        renderPlayInspector();
      };
      playTraceRestorers.push(() => { if (!runner.IsDisposed) runner.onTrace = previous; });
    };
    for (const resource of project.index.resources.filter(item => item.kind === 'scene')) {
      if (!game.Scenes.has(resource.id)) continue;
      const scene = game.Scenes.get(resource.id);
      for (const id of resource.behaviorIds ?? []) watch(scene.getVisualBehavior(id), `${resource.id}/${id}`);
      for (const element of scene.Elements.All) for (const id of behaviorIds) {
        watch(scene.getObjectVisualBehavior(element.Config.name, id), `${resource.id}/${element.Config.name}/${id}`);
      }
    }
  }
  function renderPlayInspector() {
    drawInspector({ game: activePlayGame, playRoot, sourceHit, playTrace, playProfiler, managedProject: state.managedProject, playSourceLines });
  }
  function startPlayInspector() {
    clearInterval(playInspectorTimer);
    attachPlayDraw(activePlayGame);
    const scenes = (state.managedProject?.index.resources ?? []).filter(item => item.kind === 'scene' && activePlayGame.Scenes.has(item.id)).map(item => activePlayGame.Scenes.get(item.id));
    if (!scenes.length && activePlayGame.Scenes.Current) scenes.push(activePlayGame.Scenes.Current);
    void indexPlaySource(state.managedProject, scenes);
    const breakSelect = document.getElementById('play-break-scene'), selectedBreak = breakSelect.value;
    breakSelect.replaceChildren(new Option('No breakpoint', ''));
    for (const candidate of scenes) breakSelect.add(new Option(`After ${candidate.Id} update`, candidate.Id));
    if (scenes.some(candidate => candidate.Id === selectedBreak)) breakSelect.value = selectedBreak;
    playProfiler = attachPlayProfiler(activePlayGame, scenes);
    restorePlayBreakpoints = attachSceneBreakpoints(activePlayGame, scenes,
      id => !playStepping && !playPaused && document.getElementById('play-break-scene').value === id,
      id => { if (!activePlayGame.IsPaused) activePlayGame.pause(); playPaused = true; pauseBtn.textContent = '▶ Resume'; statusEl.textContent = `Paused after scene ${id} update.`; renderPlayInspector(); },
      hit => {
        sourceHit = hit;
        if (!playStepping && !playPaused) {
          if (!activePlayGame.IsPaused) activePlayGame.pause();
          playPaused = true;
          pauseBtn.textContent = '▶ Resume';
        }
        statusEl.textContent = 'Paused after frame. Locals captured before ' + hit.path + ':' + hit.line;
        renderPlayInspector();
      });
    renderPlayInspector();
    playInspectorTimer = setInterval(renderPlayInspector, 200);
  }
  function stopPlayInspector() {
    sourceHit = null;
    clearInterval(playInspectorTimer); playInspectorTimer = null;
    restorePlayBreakpoints?.(); restorePlayBreakpoints = null;
    playProfiler?.dispose(); playProfiler = null;
    disposeInspector();
    renderPlayInspector();
  }
  document.getElementById('reset-play-profile').addEventListener('click', () => { playProfiler?.reset(); renderPlayInspector(); });

  document.getElementById('play-break-scene').addEventListener('change', event => { breakpointState?.set(event.target.value); });

  function setProjectBreakpoints(project) {
    const breaks = document.getElementById('play-break-scene'); breaks.replaceChildren(new Option('No breakpoint', ''));
    for (const item of project.scenes) breaks.add(new Option(`After ${item.id} update`, item.id));
    breakpointState?.close(); breakpointState = openBreakpointState(project.index.projectId, id => { breaks.value = id; }); breaks.value = breakpointState.value;
  }

  const playBtn = document.getElementById('btn-play');
  const pauseBtn = document.getElementById('btn-pause');
  const stepBtn = document.getElementById('btn-step');
  let playPaused = false;

  pauseBtn.addEventListener('click', () => {
    if (!activePlayGame) return;
    activePlayGame.pause();
    playPaused = !playPaused;
    if (!playPaused) sourceHit = null;
    pauseBtn.textContent = playPaused ? '▶ Resume' : '⏸ Pause';
    statusEl.textContent = playPaused ? 'Play mode paused — click Step to advance 1 frame.' : 'Play mode resumed.';
  });

  stepBtn.addEventListener('click', () => {
    if (!activePlayGame) return;
    if (!playPaused) {
      activePlayGame.pause();
      playPaused = true;
    }
    pauseBtn.textContent = '▶ Resume';
    playStepping = true;
    try { activePlayGame.stepOnce(1 / Math.max(1, activePlayGame.Viewport.Config.fps ?? 60)); }
    finally { playStepping = false; }
    renderPlayInspector();
    statusEl.textContent = 'Stepped 1 fixed frame.';
  });

  playBtn.addEventListener('click', async () => {
    if (activePlayGame) {
      detachPlayTrace();
      activePlayGame.unmount();
      activePlayGame = null;
      stopPlayInspector();
      playPaused = false;
      playRoot.style.display = 'none';
      pauseBtn.style.display = 'none';
      stepBtn.style.display = 'none';
      pauseBtn.textContent = '⏸ Pause';
      canvas.style.display = 'block';
      playBtn.textContent = '▶ Play Scene';
      statusEl.textContent = 'Returned to Edit mode.';
      return;
    }

    if (state.managedProject && window.__MAVERICK_HOSTED_PROJECT_ID__) {
      if (state.managedProject.index.projectId !== window.__MAVERICK_HOSTED_PROJECT_ID__) {
        showProjectError(new Error('The selected folder does not match this hosted editor project.'));
        return;
      }
      if (hasUnsavedManagedEdits()) {
        showProjectError(new Error('Apply the scene save bundle and reopen the project before playing its saved scene.'));
        return;
      }
      let game;
      try {
        const { MyGame } = await import('../../src/game/MyGame.ts');
        game = new MyGame();
        canvas.style.display = 'none';
        playRoot.style.display = 'block';
        game.mount(playRoot);
        if (!game.Scenes.has(state.managedSceneId)) throw new Error(`Scene '${state.managedSceneId}' is absent from the compiled game. Run check:project and rebuild.`);
        if (game.Scenes.Current?.Id !== state.managedSceneId) game.Scenes.switchTo(state.managedSceneId, game);
        attachPlayTrace(game, state.managedProject);
        activePlayGame = game;
        startPlayInspector();
        pauseBtn.style.display = 'inline-block';
        stepBtn.style.display = 'inline-block';
        pauseBtn.textContent = '⏸ Pause';
        playBtn.textContent = '■ Stop Scene';
        statusEl.textContent = `Playing saved scene '${state.managedSceneId}' with the project's real classes.`;
      } catch (error) {
        detachPlayTrace();
        game?.unmount();
        playRoot.style.display = 'none';
        canvas.style.display = 'block';
        showProjectError(error);
      }
      return;
    }

    const serialized = SceneSerializer.serialize(state.scene);
    class PlayPreviewGame extends Game {
      onReady() {
        this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
        this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
        this.Input.bindAction('up', ['ArrowUp', 'w', 'W']);
        this.Input.bindAction('down', ['ArrowDown', 's', 'S']);
        const liveScene = hydrateEditorScene(serialized, this.Logger);
        this.Scenes.add(liveScene);
        this.Scenes.switchTo(liveScene.Id, this);
      }
      onDisengaged() {}
      onDraw(dt, perf) {
        this.Viewport.clear();
        const c = this.Viewport.Canvas2DContext;
        for (let r = 0; r < ROWS; r++) {
          for (let col = 0; col < COLS; col++) {
            const t = tileData[r * COLS + col];
            if (t === 1) { c.fillStyle = '#14532d'; c.fillRect(col * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE); }
            else if (t === 2) { c.fillStyle = '#334155'; c.fillRect(col * TILE_SIZE, r * TILE_SIZE, TILE_SIZE, TILE_SIZE); }
          }
        }
        super.onDraw(dt, perf);
      }
    }

    canvas.style.display = 'none';
    playRoot.style.display = 'block';
    activePlayGame = new PlayPreviewGame({
      name: 'EditorPreview',
      viewport: { width: 640, height: 384, fps: 60, bgColor: '#0a101d', showPerfStats: true },
    });
    activePlayGame.mount(playRoot);
    startPlayInspector();
    pauseBtn.style.display = 'inline-block';
    stepBtn.style.display = 'inline-block';
    pauseBtn.textContent = '⏸ Pause';
    playBtn.textContent = '■ Stop Scene';
    statusEl.textContent = state.managedProject ? 'Inspection preview active. Build and run the managed project to test its real scene and object classes.' : 'Play mode active: click canvas and use WASD / Arrow Keys to test Hero!';
  });

  return { isPlaying: () => Boolean(activePlayGame), setProjectBreakpoints };
}
