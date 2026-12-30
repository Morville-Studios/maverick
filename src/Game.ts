import { DrawRecovery, type DrawIssue } from './DrawRecovery';
import { watchPageActivity } from './PageActivity';
export type { DrawIssue } from './DrawRecovery';
import { bindCanvasEvents, type GameKeyEvent, type GameMouseEvent } from './CanvasInput';
export { GameMouseButtons, type GameKeyEvent, type GameMouseEvent } from './CanvasInput';
import { LoadingSession, LoadingOptions, LoadingBatch, LoadRequest } from './Loading';
import { gameAssets } from './GameAssets';
import type { ManagedSceneOptions } from './SceneManager';
import { GameViewport, ViewPortConfig } from './GameViewport';
import { SpriteManager } from './SpriteManager';
import { GameElementManager } from './GameElementManager';
import { GameFontManager } from './GameFontManager';
import { SoundMixer } from './SoundMixer';
import { GameLog, GameLogLevels } from './GameLog';
import { mountGameShell, GameShell, GameShellOptions } from './GameShell';
import { InputManager } from './InputManager';
import {openPlayback, type ReplaySession, type ReplayStep} from './FixedPlayback';
import type {FixedInputFrame} from './FixedReplay';
export type {ReplayPhase,ReplaySession,ReplayStep} from './FixedPlayback';
import { SceneManager } from './SceneManager';
import { TimerManager, TweenManager } from './TimersAndTweens';
import { UIManager } from './UI';

/** Top-level configuration passed to `new Game(config, state)`. */
export interface GameConfig {
  /** Human-readable game title; also used as default canvas ID prefix. */
  name: string;
  /** Simulation speed. Draw timing and FPS stay on the unscaled clock. */
  timeScale?: number;
  /** Optional viewport dimensions, FPS target, DPR, and debug overlay flags. */
  viewport?: ViewPortConfig;
  /** Minimum log verbosity level (defaults to `GameLogLevels.info`). */
  logLevel?: GameLogLevels;
  /** When `true`, automatically resumes the loop when the tab returns to visible after a visibility-triggered pause. */
  autoResumeOnFocus?: boolean;
  /** Optional container for native accessible controls of managed visual scenes. */
  accessibilityHost?: HTMLElement;
  /** Mounted Three.js views retry transient draws. Set false to propagate errors immediately. */
  recoverDraws?:boolean;
  onDrawIssue?:(issue:DrawIssue)=>void;
}

/** Options when mounting a `Game` into a container element. */
export interface MountOptions {
  /** Add the Maverick window and in-game options to a container mount. */
  shell?: boolean | Omit<GameShellOptions,'aspectRatio'|'volumes'>;
  deferStart?: boolean;
  /** Custom `id` prefix for a newly created `<canvas>` element. */
  id?: string;
  /** Optional CSS class name applied to a newly created `<canvas>` element. */
  className?: string;
}

/** Frame timing telemetry passed to `Game.onDraw`. */
export interface SystemPerformance {
  /** Current frame index within the 1-second window (`1..frameMax`). */
  frameCurrent: number;
  /** Configured target frames per second. */
  frameMax: number;
  /** Measured frames per second over the last 1-second interval. */
  fps?: number;
}

const DEFAULT_CONFIG: GameConfig = {
  name: 'Unnamed Game',
  logLevel: GameLogLevels.info,
};

const MAX_FRAME_DELTA_SECONDS = 0.25;
const MAX_SUBSTEPS_PER_FRAME = 5;

/** Base class for Maverick Game Engine games, owning managers, DOM canvas mounting, input, and the fixed-step loop. */
export abstract class Game {
  private _elements: GameElementManager;
  private _scenes: SceneManager;
  private _ui: UIManager;
  private _input: InputManager;
  private readonly _uiGamepadButtons = new Set<string>();
  private _timers: TimerManager;
  private _tweens: TweenManager;
  private _config: GameConfig;
  private _fonts: GameFontManager;
  private _logger: GameLog;
  private _sounds: SoundMixer;
  private _sprites: SpriteManager;
  private _state: { [key: string]: any };
  private _viewport: GameViewport;
  private _isPaused: boolean;
  private _resetFrameTime = false;
  private _mountedCanvas: HTMLCanvasElement | null;
  private _ownsCanvas: boolean;
  private shell?: GameShell;
  private optionsOpen = false;
  private recovery?:DrawRecovery;
  get DrawIssue(){return this.recovery?.diagnostic;}
  retryDraw(){this.recovery?.retry();}
  /** Repaint the mounted game for capture without advancing the simulation. */
  async captureFrame(signal?:AbortSignal):Promise<Blob>{
    const canvas=this._mountedCanvas;
    if(!canvas||!this._isRunning||this.IsLoading)throw Error('Capture requires an active mounted game');
    const draw=()=>this.repaint();
    if(this.recovery)await this.recovery.submit(draw,signal);
    else draw();
    signal?.throwIfAborted();
    return new Promise((resolve,reject)=>canvas.toBlob(
      blob=>blob?resolve(blob):reject(Error('Frame encoding failed')),'image/png'));
  }
  private repaint(){
    const fps=this.Viewport.Config.fps??60;
    this.paintFrame(0,{frameCurrent:1,frameMax:fps,fps});
  }
  get Shell() { return this.shell; }
  private _cleanupListeners: Array<() => void>;
  private _cleanupVisibility: (() => void) | null;
  private _pressedKeys: Set<string>;
  private _rafId: number | null;
  private _timeoutId: ReturnType<typeof setTimeout> | null;
  private _accumulator: number;
  private _frameCounter: number;
  private _fpsElapsed: number;
  private _measuredFps: number;
  private _isRunning: boolean;
  private _loopGeneration: number;
  private _isFocused = false;
  /** Random numeric identifier assigned to this game instance for log/DOM scoping. */
  instanceID: number;

  /**
   * Creates a new `Game` instance and initializes its managers.
   * @param config - Game name, viewport settings, and log verbosity.
   * @param state - Optional shared mutable state dictionary for the game.
   */
  constructor(config: GameConfig = DEFAULT_CONFIG, state: { [key: string]: any } = {}) {
    this._config = { ...DEFAULT_CONFIG, ...config };
    this.timeScale = config.timeScale ?? 1;
    this.instanceID = Math.round(Math.random() * 1000);
    this._logger = new GameLog(this.instanceID.toString(), this._config.logLevel ?? GameLogLevels.info);
    this._logger.info('Initializing game instance...');
    this._state = state;
    this._sprites = new SpriteManager(this._logger);
    this._viewport = new GameViewport(this._sprites, this._logger, config.viewport);
    this._elements = new GameElementManager(this._logger);
    this._scenes = new SceneManager(this._logger);
    this._input = new InputManager();
    this._ui = new UIManager(active => { this._input.setSuppressed(active || this._scenes.HasModal); if (active) this._pressedKeys.clear(); });
    this._timers = new TimerManager();
    this._tweens = new TweenManager();
    this._fonts = new GameFontManager(this._logger);
    this._sounds = new SoundMixer(this._logger);
    this._isPaused = true;
    this._isRunning = false;
    this._mountedCanvas = null;
    this._ownsCanvas = false;
    this._cleanupListeners = [];
    this._cleanupVisibility = null;
    this._pressedKeys = new Set<string>();
    this._rafId = null;
    this._timeoutId = null;
    this._accumulator = 0;
    this._frameCounter = 0;
    this._fpsElapsed = 0;
    this._measuredFps = 0;
    this._loopGeneration = 0;
  }

  /** Event that fires when the game is mounted/started and game loop is about to start */
  abstract onReady(): void;

  /** Event that fires when the game terminates or unmounts. Use this to dispose game resources */
  abstract onDisengaged(): void;

  /** Returns true when a loop timer/animation frame is active. */
  get IsLoopActive(): boolean {
    return this._isRunning && (this._rafId !== null || this._timeoutId !== null);
  }

  private _timeScale = 1;
  get timeScale(): number { return this._timeScale; }
  set timeScale(rate: number) {
    if (!Number.isFinite(rate) || rate < 0) throw new RangeError('Invalid simulation speed');
    this._timeScale = rate;
  }

  /** Whether simulation updates are currently paused. */
  get IsPaused(): boolean { return this._isPaused; }
  private playback?: ReplaySession;
  get IsReplaying(): boolean { return !!this.playback; }

  /** Returns true if the given keyboard key is currently pressed. */
  isKeyDown(key: string): boolean {
    return this._pressedKeys.has(key);
  }

  /**
   * Mounts the game onto an existing `<canvas>` or creates a `<canvas>` inside a container element,
   * binds DOM input/focus events, and starts the game loop.
   */
  mount(target: HTMLCanvasElement | HTMLElement, options: MountOptions = {}): HTMLCanvasElement {
    if (this._mountedCanvas) {
      this.unmount();
    }

    let canvas: HTMLCanvasElement;
    if (typeof HTMLCanvasElement !== 'undefined' && target instanceof HTMLCanvasElement) {
      if (options.shell) throw Error('Mount the game shell in a container element.');
      canvas = target;
      this._ownsCanvas = false;
    } else {
      if (typeof document === 'undefined') {
        throw new Error('Cannot mount Game without a DOM document.');
      }
      canvas = document.createElement('canvas');
      canvas.id = `${options.id ?? this._config.name}:${this.instanceID}`;
      if (options.className) {
        canvas.className = options.className;
      }
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.tabIndex = 0;
      if (options.shell) {
        const opts = options.shell === true ? {} : options.shell;
        const {width = 360, height = 270} = this._viewport.Config;
        const volumes = { master: this.Sounds.getBusVolume('master'), music: this.Sounds.getBusVolume('music'), sfx: this.Sounds.getBusVolume('sfx') };
        this.shell = mountGameShell(target, {
          ...opts,
          title: opts.title ?? this._config.name,
          aspectRatio: width / height,
          volumes,
          onSettings: settings => {
            for (const bus of ['master','music','sfx'] as const) {
              if (volumes[bus] !== settings[bus]) this.Sounds.setBusVolume(bus, volumes[bus] = settings[bus]);
            }
            const previousRatio = this.Viewport.DevicePixelRatio;
            this.Viewport.setRenderScale(settings.renderScale);
            opts.onSettings?.(settings);
            // Resizing clears the backing store. Repaint even when paused without advancing the game.
            if (this._mountedCanvas === canvas && this._isRunning && !this.IsLoading &&
                previousRatio !== this.Viewport.DevicePixelRatio) {
              const fps = this.Viewport.Config.fps || 60;
              this.drawFrame(0, { frameCurrent: (this._frameCounter % fps) + 1, frameMax: fps, fps: this._measuredFps || fps });
            }
          },
          onMenuChange: open => {
            this.optionsOpen = open;
            this._pressedKeys.clear();
            this._input.clearAll();
            if (!open && opts.navigation && this._mountedCanvas === canvas) {
              // Record held axes and buttons before either gameplay or a paused modal resumes.
              this._input.setSuppressed(true);
              try {
                this._input.pollGamepads();
                this._uiGamepadButtons.clear();
                for (const pad of this._input.Gamepads) {
                  pad.buttons.forEach((button,index)=>{
                    if (button.pressed) this._uiGamepadButtons.add(pad.index+':'+index);
                  });
                }
              } finally {
                this._input.setSuppressed(this._ui.HasModal || this._scenes.HasModal);
              }
            }
            this.clearCaptured?.();
            this._resetFrameTime = true;
            opts.onMenuChange?.(open);
          }
        });
        const surface = this.shell.surface;
        this._cleanupListeners.push(this.Viewport.onResize(({width,height}) => () => {
          surface.style.setProperty('--maverick-aspect', String(width / height));
        }));
        const splash = target.querySelector('[data-maverick-loading]');
        if (splash) this.shell.surface.appendChild(splash);
      }
      (this.shell?.surface ?? target).appendChild(canvas);
      this._ownsCanvas = true;
    }

    this._mountedCanvas = canvas;
    try {
      this._viewport.attachCanvas(canvas);
      if(this._viewport.Three&&this._config.recoverDraws!==false){
        const recovery=this.recovery=new DrawRecovery(canvas,
          ()=>this.Viewport.NativeSurface?.discard?.(),this._config.onDrawIssue);
        this._cleanupListeners.push(()=>{recovery.dispose();this.recovery=undefined;});
      }
      if (this.shell) this.Viewport.setRenderScale(this.shell.settings.renderScale);
      const input = bindCanvasEvents(this, canvas, this._pressedKeys, focused => { this._isFocused = focused; });
      this.clearCaptured = input.clearCaptured;
      this._cleanupListeners.push(() => { this.clearCaptured = undefined; input.dispose(); });
      if (this.detached && this.managed) {
        this.detached = false;
        if (canvas.parentElement) this.managed.attach(canvas.parentElement);
        this._sounds.reopen();
        this._resetFrameTime = true;
        if (this._isRunning) this.startGameLoop();
      } else if (!options.deferStart) this.start();
    } catch (error) {
      this._scenes.deactivateVisualBehaviors();
      this.cleanupMountResources();
      throw error;
    }
    return canvas;
  }

  /**
   * Unmounts the game from its canvas, removes DOM listeners, stops the loop, and detaches owned canvas elements.
   */
  unmount() {
    this.playback?.cancel();
    if (this.managed && !this.IsLoading && this._isRunning) {
      this.detached = true;
      this.stopLoop();
    } else this.terminate();
    this.cleanupMountResources();
  }

  private cleanupMountResources() {
    for (const cleanup of this._cleanupListeners.splice(0)) {
      cleanup();
    }
    this._pressedKeys.clear();
    this._input.clearAll();
    this._uiGamepadButtons.clear();
    this._sounds.dispose();
    this._viewport.detachCanvas();
    if (this._ownsCanvas && this._mountedCanvas?.parentNode) {
      this._mountedCanvas.parentNode.removeChild(this._mountedCanvas);
    }
    this._mountedCanvas = null;
    this._ownsCanvas = false;
    const shell = this.shell;
    this.shell = undefined;
    shell?.dispose();
  }

  private managed?: LoadingSession
  private clearCaptured?:()=>void
  private detached = false
  private launchPause = false
  private allowCommit?: string

  /** Declare shared resources once before managed startup. */
  onPreload?(batch: LoadingBatch): void

  get Loading() { return this.managed }
  get Assets(): LoadingSession {
    if (!this.managed) throw Error('Use Game.launch before accessing managed assets')
    return this.managed
  }
  get IsLoading() { return !!this.managed?.busy }

  /** Start a managed game after mounting with deferStart, or headlessly. */
  launch(initialSceneId: string, options: LoadingOptions = {}): LoadRequest {
    if (this.managed || this._isRunning) throw Error('Terminate the active game before launch')
    this.Scenes.get(initialSceneId)
    this._sounds.reopen()
    this.launchPause = false
    const session = this.managed = new LoadingSession({
      target: this._mountedCanvas?.parentElement ?? undefined, ...options
    },gameAssets(this))
    let previous = ''
    session.subscribe(state => {
      if (previous && previous !== state.target && this.Scenes.has(previous))
        this.Scenes.get(previous).setLoading({...state,target:previous,phase:'cancelled',stage:'cancelled'})
      previous = session.busy ? state.target : ''
      if (this.Scenes.has(state.target)) this.Scenes.get(state.target).setLoading(state)
      if (state.phase === 'idle') return
      if (state.phase === 'loading' && state.stage === 'declaration') {
        this.clearCaptured?.()
        this._input.clearAll()
        this._pressedKeys.clear()
        this._uiGamepadButtons.clear()
        this._sounds.setLoading(true)
      }
      if (!session.busy) {
        this._sounds.setLoading(false)
        this._resetFrameTime = true
        this._accumulator = 0
      }
    })
    return this.prepareScene(initialSceneId,{},true)
  }

  /** @internal SceneManager is the public transition entry point. */
  prepareScene(id:string, options:ManagedSceneOptions, boot=false):LoadRequest {
    const scene = this.Scenes.get(id)
    const session = this.Assets
    if (!boot && !this._isRunning) throw Error('Await game launch before changing scenes')
    if (options.transition?.duration !== undefined && !Number.isFinite(options.transition.duration)) throw RangeError("Invalid transition duration")
    const old = this.Scenes.LayerIds
    const request = session.run(id,batch=>scene.onPreload?.(batch),async signal=>{
      if (this.Scenes.get(id) !== scene) throw Error('Scene registration changed')
      if (boot) {
        this.startInternal()
        if (this.launchPause) this._isPaused = true
      }
      if (signal.aborted) return
      this.allowCommit = id
      try {
        if (options.mode === 'push') this.Scenes.pushLayer(id,options.layer)
        else if (options.mode === 'replace') this.Scenes.replaceLayer(id,options.layer)
        else this.Scenes.switchTo(id,this,options.transition)
      } finally { this.allowCommit = undefined }
      if (signal.aborted) return
      const fps = this.Viewport.Config.fps || 60
      const draw = () => {
        this.onDraw(0,{frameCurrent:1,frameMax:fps,fps})
        this.Viewport.flush()
      }
      if (options.transition && this.Scenes.IsTransitioning) {
        session.revealTransition()
        let previous = performance.now()
        while (this.Scenes.IsTransitioning && !signal.aborted) {
          if (typeof requestAnimationFrame === 'undefined') {
            this.Scenes.advanceTransition(Number.MAX_VALUE,true)
          } else {
            const now = await new Promise<number>(resolve=>{
              const frame = requestAnimationFrame(time=>{
                signal.removeEventListener('abort',cancel)
                resolve(time)
              })
              const cancel = () => { cancelAnimationFrame(frame); resolve(previous) }
              signal.addEventListener('abort',cancel,{once:true})
            })
            if (signal.aborted) return
            this.Scenes.advanceTransition(Math.max(0,now-previous)/1000,true)
            previous = now
          }
          if(this.recovery)await this.recovery.submit(draw,signal)
          else draw()
        }
      } else if(this.recovery)await this.recovery.submit(draw,signal)
      else draw()
    },boot ? batch=>this.onPreload?.(batch) : undefined)
    let off: (()=>void) | undefined
    off = session.subscribe(state=>{
      if (state.phase === 'active' || state.phase === 'cancelled') {
        for (const key of old) if (!this.Scenes.LayerIds.includes(key)) session.releaseScene(key)
        off?.()
      }
    })
    return request
  }

  /** @internal */
  assertPrepared(id: string) {
    if (!this.managed) return
    if (this.allowCommit === id) { this.allowCommit = undefined; return }
    if (this.IsLoading || this.Scenes.get(id).onPreload) throw Error('Use Scenes.loadTo for managed scenes')
  }

  /** Starts or restarts the game loop */
  start() {
    if (this.managed) throw Error('Terminate the managed game before starting again');
    this.startInternal();
  }

  private startInternal() {
    this._logger.info('Game is starting...');
    this._isPaused = true;
    this._isRunning = false;
    this.stopLoop();
    this._timers.clear();
    this._tweens.clear();
    this._sounds.reopen();
    this._accumulator = 0;
    this._frameCounter = 0;
    this._fpsElapsed = 0;
    this._measuredFps = 0;
    const startupGeneration = this._loopGeneration;
    try {
      this.onReady();
    } catch (error) {
      this._scenes.deactivateVisualBehaviors();
      if (this._cleanupVisibility) {
        this._cleanupVisibility();
        this._cleanupVisibility = null;
      }
      this._timers.clear();
      this._tweens.clear();
      this.stopLoop();
      throw error;
    }
    if (startupGeneration !== this._loopGeneration) {
      return;
    }
    this._scenes.activateVisualBehaviors();
    this._isPaused = false;
    this._isRunning = true;
    this.attachVisibilityListener();
    this.startGameLoop();
    this._logger.info('Game has started!');
  }

  /** Call this to pause or unpause the game */
  pause() {
    if(this.playback){
      const wasPaused=this._isPaused;
      this.playback.cancel();
      if(!wasPaused)return;
    }
    if (this.IsLoading && !this._isRunning) { this.launchPause = !this.launchPause; return; }
    this._isPaused = !this._isPaused;
    this._logger.info(`Game is ${this._isPaused ? 'paused' : 'unpaused'}.`);
  }

  /** Terminate the game and stop the game loop */
  terminate() {
    this.recovery?.cancel();
    let teardownError:unknown;
    if (this.managed) {
      const session = this.managed;
      this.managed = undefined;
      this.detached = false;
      this._sounds.setLoading(false);
      try { this.Scenes.disposeLayers(); } catch(error) { teardownError = error; } finally { session.dispose(); }
    }
    this._logger.info('Game is terminating...');
    this.cleanupRunResources(true);
    const terminatedGeneration = this._loopGeneration;
    try {
      this.onDisengaged();
    } finally {
      // Termination is authoritative even if the hook starts another run.
      const lifecycleReentered =
        this._loopGeneration !== terminatedGeneration || this._isRunning || !this._isPaused;
      this.cleanupRunResources(lifecycleReentered);
    }
    if (teardownError) throw teardownError;
    this._logger.info('Game is terminated!');
  }

  private cleanupRunResources(stopAudio: boolean) {
    this.playback?.cancel();
    this._isPaused = true;
    this._isRunning = false;
    this.stopLoop();
    if (this._cleanupVisibility) {
      this._cleanupVisibility();
      this._cleanupVisibility = null;
    }
    this._pressedKeys.clear();
    this._input.clearAll();
    this._uiGamepadButtons.clear();
    this._timers.clear();
    this._tweens.clear();
    this._scenes.deactivateVisualBehaviors();
    this._scenes.clearClocks();
    if (stopAudio) {
      this._sounds.stopAll();
    }
  }

  /**
   * Advances simulation using a fixed timestep accumulator and draws once.
   * Useful for deterministic unit tests and headless stepping.
   * @returns Number of fixed simulation substeps executed.
   */
  step(deltaSeconds: number): number {
    if(this.playback)return 0;
    return this.advanceClock(deltaSeconds, this.timeScale);
  }
  private advanceClock(deltaSeconds: number, rate: number, playback?:{frame:FixedInputFrame; receipt:ReplayStep}): number {
    if(this.recovery?.resume(()=>this.repaint()))return 0;
    if (this.optionsOpen || this._isPaused || this.IsLoading || this.detached) {
      return 0;
    }
    const runGeneration = this._loopGeneration;
    const targetFps = Math.max(1, this._viewport.Config.fps ?? 60);
    const fixedStep = 1 / targetFps;
    const clampedDelta = Math.min(Math.max(0, deltaSeconds), MAX_FRAME_DELTA_SECONDS);

    if(!playback)this._accumulator += clampedDelta * rate;
    let steps = 0;
    while (playback ? steps===0 : this._accumulator >= fixedStep && steps < MAX_SUBSTEPS_PER_FRAME) {
      if(playback){
        this._input.applyRecordedFrame(playback.frame,playback.receipt.unsupported);
        playback.receipt.consumed=true;
        playback.receipt.phase='input';
      }else{
        this._accumulator -= fixedStep;
        this._input.pollGamepads();
        this.pollModalGamepad();
        this._input.update();
      }
      this._timers.update(fixedStep);
      if(playback)playback.receipt.phase='timers';
      if (this.isStepInterrupted(runGeneration)) {
        return steps;
      }
      this._tweens.update(fixedStep);
      if(playback)playback.receipt.phase='tweens';
      if (this.isStepInterrupted(runGeneration)) {
        return steps;
      }
      this._scenes.updateVisualBehaviors(fixedStep);
      if(playback)playback.receipt.phase='behaviors';
      if (this.isStepInterrupted(runGeneration)) {
        return steps;
      }
      this.onUpdate(fixedStep);
      if(playback)playback.receipt.phase='update';
      steps += 1;
      if (this.isStepInterrupted(runGeneration)) {
        return steps;
      }
      this._scenes.captureVisualContacts();
      if(playback)playback.receipt.phase='contacts';
      if (this.isStepInterrupted(runGeneration)) {
        return steps;
      }
    }
    if (steps === MAX_SUBSTEPS_PER_FRAME && this._accumulator >= fixedStep) {
      this._accumulator = 0;
    }

    this._frameCounter += 1;
    this._fpsElapsed += clampedDelta;
    if (this._fpsElapsed >= 1) {
      this._measuredFps = Math.round(this._frameCounter / this._fpsElapsed);
      this._frameCounter = 0;
      this._fpsElapsed = 0;
    }

    const perf: SystemPerformance = {
      frameCurrent: (this._frameCounter % targetFps) + 1,
      frameMax: targetFps,
      fps: this._measuredFps || targetFps,
    };

    if (this.isStepInterrupted(runGeneration)) {
      return steps;
    }

    this.drawFrame(clampedDelta, perf);
    return steps;
  }

  private drawFrame(deltaSeconds: number, perf: SystemPerformance) {
    if(this.recovery)this.recovery.draw(()=>this.paintFrame(deltaSeconds,perf));
    else this.paintFrame(deltaSeconds,perf);
  }

  private paintFrame(deltaSeconds:number,perf:SystemPerformance) {
    this.onDraw(deltaSeconds, perf);

    if ((this._viewport.ActiveRenderer !== 'external' || this._viewport.Config.present2D || this._viewport.NativeSurface) && this._viewport.Config.showPerfStats && this._viewport.Canvas) {
      this._viewport.drawText(
        `FPS: ${perf.fps} (${perf.frameCurrent}/${perf.frameMax})`,
        { x: 8, y: 8 },
        { family: 'monospace', size: '12px', color: '#0f0' }
      );
    }

    if ((this._viewport.ActiveRenderer !== 'external' || this._viewport.Config.present2D || this._viewport.NativeSurface) && this._viewport.Config.showFocusIndicator !== false && this._viewport.Canvas) {
      this.drawFocusIndicator();
    }

    this._viewport.flush();
  }

  /** Play resolved input through the existing paused game, one explicit fixed tick at a time.
   * The host owns the initial state and must check the recording's timestep. */
  beginReplay(frames:readonly FixedInputFrame[], signal?:AbortSignal):ReplaySession {
    if(this.playback || !this._isRunning || !this._isPaused)
      throw new Error('Playback requires a running, paused game with no active replay');
    const session=openPlayback(frames,signal,()=>this._scenes.Current?.Id??null,(frame,receipt)=>{
      if(!this._isRunning)receipt.reason='stopped';
      else if(this.detached)receipt.reason='detached';
      else if(this.IsLoading)receipt.reason='loading';
      else if(this.optionsOpen||this._ui.HasModal||this._scenes.HasModal)receipt.reason='modal';
      if(receipt.reason)return;
      const generation=this._loopGeneration;
      this._isPaused=false;
      try{
        this.advanceClock(1/Math.max(1,this._viewport.Config.fps??60),1,{frame,receipt});
        if(!receipt.consumed)receipt.reason='recovery';
        else if(receipt.phase==='contacts'&&!this.isStepInterrupted(generation))receipt.status='completed';
        else {
          receipt.status='interrupted';
          receipt.reason=!this._isRunning?'stopped':this.IsLoading?'loading':
            this.optionsOpen?'modal':!this.playback?'cancelled':'interrupted';
        }
      }finally{
        if(this._isRunning&&generation===this._loopGeneration)this._isPaused=true;
      }
    },()=>{
      this.playback=undefined;
      this._isPaused=true;
      this.clearLiveInput();
    });
    this.clearLiveInput();
    this.playback=session;
    return session;
  }

  /** Advance one requested interval while paused, then remain paused. */
  stepOnce(deltaSeconds: number): number {
    if(this.playback)throw new Error('Use the active replay session');
    if (this.IsLoading) return 0;
    if (!this._isRunning || !this._isPaused) throw new Error('Single-step requires a running, paused game.');
    const generation = this._loopGeneration;
    this._isPaused = false;
    try { return this.advanceClock(deltaSeconds, 1); }
    finally { if (this._isRunning && this._loopGeneration === generation) this._isPaused = true; }
  }

  /** Whether the mounted `<canvas>` currently has keyboard focus. */
  get IsFocused(): boolean {
    return this._isFocused;
  }

  /** Resolved game configuration. */
  get Config() { return this._config; }

  /** Default flat element registry (for single-scene games). */
  get Elements() { return this._elements; }

  /** Scene registry and active-scene transition manager. */
  get Scenes() { return this._scenes; }

  /** Retained in-canvas UI manager (`UIPanel`, `UIButton`, `UILabel`, etc.). */
  get UI() { return this._ui; }

  /** Action-mapped input manager (`bindAction`, `isActionJustPressed`, etc.). */
  get Input() { return this._input; }

  /** @internal Combine stacked scene capture with managed widget capture. */
  setSceneInputSuppressed(active: boolean) {
    this._input.setSuppressed(active || this._ui.HasModal);
    if (active) {
      this._pressedKeys.clear();
      this._ui.cancelPointer();
    }
  }

  private pollModalGamepad(): void {
    const current = new Set<string>();
    for (const pad of this._input.Gamepads) {
      if (!pad) continue;
      for (let button = 0; button < pad.buttons.length; button++) {
        const id = `${pad.index}:${button}`;
        if (!pad.buttons[button]?.pressed) continue;
        current.add(id);
        if (this._uiGamepadButtons.has(id)) continue;
        if (this._scenes.dispatchInput({ type: 'gamepad', button, index: pad.index })) {
          this._input.captureGamepadButton(button, pad.index);
          continue;
        }
        if (this._ui.HasModal && [0, 12, 13, 14, 15].includes(button)) {
          if (button === 12 || button === 13) this._ui.focusNext(button === 12);
          else this._ui.handleKeyDown(button === 0 ? 'Enter' : button === 14 ? 'ArrowLeft' : 'ArrowRight');
        }
      }
    }
    this._uiGamepadButtons.clear(); for (const id of Array.from(current)) this._uiGamepadButtons.add(id);
  }

  /** Pause-aware simulation timer manager. */
  get Timers() { return this._timers; }

  /** Pause-aware property tweening manager. */
  get Tweens() { return this._tweens; }

  /** Named font configuration registry. */
  get Fonts() { return this._fonts; }

  /** Per-instance console logger. */
  get Logger() { return this._logger; }

  /** Pooled audio mixer for sound effects and music. */
  get Sounds() { return this._sounds; }

  /** Image source loader and spritesheet metadata registry. */
  get Sprites() { return this._sprites; }

  /** Shared mutable game state dictionary. */
  get State() { return this._state; }

  /** Canvas 2D viewport managing DPR scaling, coordinate mapping, and rendering. */
  get Viewport() { return this._viewport; }

  /**
   * Default per-frame render hook; delegates to `this.Scenes.draw`. Override for custom rendering.
   * @param timeDelta - Frame delta duration in seconds.
   * @param _sysPerf - Frame timing telemetry.
   */
  onDraw(timeDelta: number, _sysPerf: SystemPerformance): void {
    this._scenes.draw(this, timeDelta);
  }

  /**
   * Default fixed-step update hook; delegates to `this.Scenes.update`. Override for custom simulation.
   * @param timeDelta - Fixed simulation step duration in seconds.
   */
  onUpdate(timeDelta: number): void {
    this._scenes.update(this, timeDelta);
  }

  private clearLiveInput() {
    this._pressedKeys.clear();
    this._uiGamepadButtons.clear();
    this._ui.cancelPointer();
    this.clearCaptured?.();
    this._input.clearAll();
  }

  private attachVisibilityListener() {
    if (typeof document === 'undefined' || this._cleanupVisibility) {
      return;
    }
    let pausedByVisibility = false;
    this._cleanupVisibility = watchPageActivity(suspended => {
      if (!this.playback) this.clearLiveInput();
      this._sounds.setPageSuspended(suspended);
      this._resetFrameTime = true;
      if (suspended) {
        pausedByVisibility = !this._isPaused;
        this._isPaused = true;
        this.Logger.info('Game is paused as it is not in focus');
      } else if (pausedByVisibility && this._config.autoResumeOnFocus && !this.playback) {
        pausedByVisibility = false;
        this._isPaused = false;
        this.Logger.info('Game resumed as tab returned to focus');
      }
    });
  }

  private drawFocusIndicator() {
    const canvas = this._viewport.Canvas;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = this._viewport.Canvas2DContext;
    } catch {
      ctx = canvas.getContext('2d');
    }
    if (!ctx || typeof ctx.save !== 'function') return;
    const width = this._viewport.Config.width ?? 360;
    const height = this._viewport.Config.height ?? 270;
    const label = this._isFocused ? '● FOCUSED' : '○ CLICK CANVAS TO FOCUS';
    const badgeW = this._isFocused ? 84 : 176;
    const badgeH = 20;
    const badgeX = width - badgeW - 8;
    const badgeY = 8;

    ctx.save();
    ctx.lineWidth = 2;
    ctx.strokeStyle = this._isFocused ? 'rgba(52, 211, 153, 0.55)' : 'rgba(251, 191, 36, 0.75)';
    ctx.strokeRect(1, 1, width - 2, height - 2);

    ctx.fillStyle = this._isFocused ? 'rgba(6, 78, 59, 0.8)' : 'rgba(120, 53, 15, 0.85)';
    ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
    ctx.strokeStyle = this._isFocused ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);

    ctx.fillStyle = this._isFocused ? '#6ee7b7' : '#fde68a';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, badgeX + badgeW / 2, badgeY + badgeH / 2 + 0.5);
    ctx.restore();
  }

  private stopLoop() {
    this._loopGeneration += 1;
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
    }
    this._rafId = null;
    if (this._timeoutId !== null) {
      clearTimeout(this._timeoutId);
      this._timeoutId = null;
    }
  }

  private startGameLoop() {
    const generation = ++this._loopGeneration;
    const clock = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
    let previousTimestamp = clock();
    const interval = 1000 / 60;
    let deadline = previousTimestamp;
    const schedule = () => {
      if (typeof requestAnimationFrame === 'function') {
        this._rafId = requestAnimationFrame(tick);
        return;
      }
      // Schedule against the clock rather than adding draw time to every period.
      const now = clock();
      deadline = Math.max(deadline + interval, now);
      this._timeoutId = setTimeout(() => tick(clock()), Math.ceil(deadline - now));
    };

    const tick = (now: number) => {
      if (!this._isRunning || generation !== this._loopGeneration) {
        return;
      }
      this._rafId = null;
      this._timeoutId = null;
      const deltaSeconds = this._resetFrameTime ? 0 : (now - previousTimestamp) / 1000;
      this._resetFrameTime = false;
      previousTimestamp = now;
      this.step(deltaSeconds);

      if (!this._isRunning || generation !== this._loopGeneration) {
        return;
      }
      schedule();
    };

    schedule();
  }

  private isStepInterrupted(generation: number): boolean {
    return this.optionsOpen || this.IsLoading || this._isPaused || !this._isRunning || generation !== this._loopGeneration;
  }

  /** Optional hook invoked when the canvas is clicked. */
  onMouseClick?(_event: GameMouseEvent) {}
  /** Optional hook invoked when a mouse button is pressed on the canvas. */
  onMouseDown?(_event: GameMouseEvent) {}
  /** Optional hook invoked when a mouse button is released on the canvas. */
  onMouseUp?(_event: GameMouseEvent) {}
  /** Optional hook invoked when a key is pressed while the canvas has focus. */
  onKeyDown?(_event: GameKeyEvent) {}
  /** Optional hook invoked when a key is released while the canvas has focus. */
  onKeyUp?(_event: GameKeyEvent) {}
}
