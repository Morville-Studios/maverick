import { attachPlayDraw, drawInspector, disposeInspector } from './play-inspector.mjs';
import { dependencies, loadingAssets, resolveBundles, assetFile } from './loading-project.mjs';
import { inspectProjectResources } from './project-browser.mjs';
import { attachPlayProfiler } from './play-profiler.mjs';
import { attachSceneBreakpoints, breakpointKey, sceneHookLines } from './play-breakpoints.mjs';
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
  let sourceGeneration = 0;
  async function indexPlaySource(project, scenes) {
    const generation = ++sourceGeneration;
    playSourceLines.clear();
    for (const scene of scenes) {
      const script = project?.index.resources.find(item => item.kind === 'scene' && item.id === scene.Id)?.script;
      if (!script) continue;
      try {
        const parts = script.split('/'); let folder = project.directory;
        for (const part of parts.slice(0, -1)) folder = await folder.getDirectoryHandle(part);
        const source = await (await (await folder.getFileHandle(parts.at(-1))).getFile()).text();
        if (generation !== sourceGeneration) return;
        for (const [method, line] of Object.entries(sceneHookLines(source))) {
          playSourceLines.set(scene.Id + ':' + method, line);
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
    drawInspector({ game: activePlayGame, playRoot, sourceHit, loadingSnapshot, playTrace, playProfiler, managedProject: state.managedProject, playSourceLines });
  }
  function populateBreakpoints(select, ids, selected) {
    select.replaceChildren(new Option('No breakpoint', ''));
    select.setAttribute('aria-label', 'Pause after scene update or draw');
    for (const id of ids) for (const phase of ['update', 'draw']) {
      select.add(new Option('After ' + id + ' ' + phase, breakpointKey(id, phase)));
    }
    select.value = selected;
    if (select.selectedIndex < 0) select.value = '';
  }
  function startPlayInspector() {
    clearInterval(playInspectorTimer);
    attachPlayDraw(activePlayGame);
    const scenes = (state.managedProject?.index.resources ?? []).filter(item => item.kind === 'scene' && activePlayGame.Scenes.has(item.id)).map(item => activePlayGame.Scenes.get(item.id));
    if (!scenes.length && activePlayGame.Scenes.Current) scenes.push(activePlayGame.Scenes.Current);
    void indexPlaySource(state.managedProject, scenes);
    const breakSelect = document.getElementById('play-break-scene'), selectedBreak = breakSelect.value;
    populateBreakpoints(breakSelect, scenes.map(scene => scene.Id), selectedBreak);
    playProfiler = attachPlayProfiler(activePlayGame, scenes);
    restorePlayBreakpoints = attachSceneBreakpoints(activePlayGame, scenes,
      id => !playStepping && !playPaused && document.getElementById('play-break-scene').value === id,
      (id, phase) => { if (!activePlayGame.IsPaused) activePlayGame.pause(); playPaused = true; pauseBtn.textContent = '▶ Resume'; statusEl.textContent = `Paused after scene ${id} ${phase}.`; renderPlayInspector(); },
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
    sourceGeneration++; playSourceLines.clear();
    clearInterval(playInspectorTimer); playInspectorTimer = null;
    restorePlayBreakpoints?.(); restorePlayBreakpoints = null;
    playProfiler?.dispose(); playProfiler = null;
    disposeInspector();
    renderPlayInspector();
  }
  document.getElementById('reset-play-profile').addEventListener('click', () => { playProfiler?.reset(); renderPlayInspector(); });

  document.getElementById('play-break-scene').addEventListener('change', event => { breakpointState?.set(event.target.value); });

  function setProjectBreakpoints(project) {
    const breaks = document.getElementById('play-break-scene');
    populateBreakpoints(breaks, project.scenes.map(item => item.id), '');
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

  let loadingSnapshot, unsubscribeLoading;
  const inspectionURLs = [];

  function observeLaunch(game, request, success) {
    activePlayGame = game;
    playBtn.textContent = 'Stop Scene';
    statusEl.textContent = 'Preparing scene...';
    startPlayInspector();
    if (!request) {
      statusEl.textContent = success;
      pauseBtn.style.display = stepBtn.style.display = 'inline-block';
      return;
    }
    unsubscribeLoading = game.Loading.subscribe(snapshot => {
      if (activePlayGame !== game) return;
      loadingSnapshot = snapshot;
      const ready = snapshot.phase === 'active';
      pauseBtn.style.display = stepBtn.style.display = ready ? 'inline-block' : 'none';
      statusEl.textContent = ready ? success : snapshot.error?.message ?? 'Preparing scene...';
      renderPlayInspector();
    });
    request.ready.catch(error => {
      if (activePlayGame === game) showProjectError(error);
    });
  }

  async function inspectionLaunch(game, data, quickPlay) {
    const settings = state.managedProject?.index.loading ?? {};
    const liveScene = hydrateEditorScene(data, game.Logger);
    const local = settings.scenes?.[data.id];
    const entries = [];
    let logo;
    if (state.managedProject) {
      const resources = await inspectProjectResources(state.managedProject);
      const refs = dependencies(resources, data.id);
      const {fallback} = resolveBundles(state.managedProject.index,resources,{shared:[],scenes:{},...settings});
      for (const key of fallback) refs.add(key);
      for (const element of data.elements) {
        if (element.sprite) refs.add('spritesheet:' + element.sprite.split('/')[0]);
      }
      const keys = new Set([...(settings.shared ?? []), ...(local?.required ?? [])]);
      for (const key of loadingAssets(state.managedProject.index)) if (refs.has(key)) keys.add(key);
      const all = new Set([...keys, ...(local?.optional ?? [])]);
      if (settings.logo) all.add('spritesheet:' + settings.logo);
      for (const key of all) {
        try {
          const url = URL.createObjectURL(await assetFile(state.managedProject, key));
          inspectionURLs.push(url);
          if (key === 'spritesheet:' + settings.logo) logo = url;
          entries.push({ key, url, optional: !keys.has(key) });
        } catch (error) { if (keys.has(key)) throw error; }
      }
    }
    liveScene.onPreload = batch => {
      for (const {key,url,optional} of entries) {
        const kind = key.split(':')[0];
        const method = { spritesheet:'image', sound:'audio', font:'font' }[kind];
        batch[method](key,url,optional);
      }
    };
    game.Scenes.add(liveScene);
    if (typeof game.launch !== 'function') {
      const initialize = game.onReady.bind(game);
      game.onReady = () => { initialize(); game.Scenes.switchTo(data.id,game); };
      game.mount(playRoot);
      return null;
    }
    game.mount(playRoot, {deferStart:true});
    return game.launch(data.id, {quickPlay, logo, logoAlt:settings.logoAlt, label:settings.label, accent:settings.accent, background:settings.background});
  }

  function releasePreview() {
    unsubscribeLoading?.();
    unsubscribeLoading = loadingSnapshot = undefined;
    const managed = activePlayGame?.Loading;
    activePlayGame?.unmount();
    if (managed && activePlayGame.Loading === managed) activePlayGame.terminate();
    activePlayGame = null;
    for (const url of inspectionURLs.splice(0)) URL.revokeObjectURL(url);
  }

  playBtn.addEventListener('click', async () => {
    const quickPlay = !document.getElementById('full-launch').checked;
    if (activePlayGame) {
      detachPlayTrace();
      releasePreview();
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
      playBtn.disabled = true;
      try {
        const { MyGame } = await import('../../src/game/MyGame.ts');
        game = new MyGame();
        if (typeof game.prepareEditorPlay === 'function') await game.prepareEditorPlay();
        canvas.style.display = 'none';
        playRoot.style.display = 'block';
        const id = quickPlay ? state.managedSceneId : state.managedProject.index.startupSceneId;
        if (typeof game.launchProject === 'function' && typeof game.launch === 'function') {
          game.mount(playRoot, {deferStart:true});
          const request = game.launchProject(id,quickPlay);
          attachPlayTrace(game, state.managedProject);
          observeLaunch(game, request, "Playing saved scene '" + id + "' with the project's real classes.");
          return;
        }
        game.mount(playRoot);
        if (!game.Scenes.has(id)) throw new Error(`Scene '${id}' is absent from the compiled game. Run check:project and rebuild.`);
        if (game.Scenes.Current?.Id !== id) game.Scenes.switchTo(id, game);
        attachPlayTrace(game, state.managedProject);
        activePlayGame = game;
        startPlayInspector();
        pauseBtn.style.display = 'inline-block';
        stepBtn.style.display = 'inline-block';
        pauseBtn.textContent = '⏸ Pause';
        playBtn.textContent = '■ Stop Scene';
        statusEl.textContent = `Playing saved scene '${id}' with the project's real classes.`;
      } catch (error) {
        detachPlayTrace();
        game?.unmount();
        playRoot.style.display = 'none';
        canvas.style.display = 'block';
        showProjectError(error);
      } finally { playBtn.disabled = false; }
      return;
    }

    const serialized = SceneSerializer.serialize(state.scene);
    class PlayPreviewGame extends Game {
      onReady() {
        this.Input.bindAction('left', ['ArrowLeft', 'a', 'A']);
        this.Input.bindAction('right', ['ArrowRight', 'd', 'D']);
        this.Input.bindAction('up', ['ArrowUp', 'w', 'W']);
        this.Input.bindAction('down', ['ArrowDown', 's', 'S']);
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
    const preview = new PlayPreviewGame({
      name: 'EditorPreview',
      viewport: { width: 640, height: 384, fps: 60, bgColor: '#0a101d', showPerfStats: true },
    });
    playBtn.disabled = true;
    try {
      const request = await inspectionLaunch(preview, serialized, quickPlay);
      observeLaunch(preview,request,state.managedProject ? 'Inspection preview active. Build and run the managed project to test its real scene and object classes.' : 'Play mode active: click canvas and use WASD / Arrow Keys to test Hero!');
    } catch (error) {
      preview.unmount();
      releasePreview();
      playRoot.style.display = 'none';
      canvas.style.display = 'block';
      showProjectError(error);
    } finally { playBtn.disabled = false; }
  });

  return { isPlaying: () => Boolean(activePlayGame), setProjectBreakpoints };
}
