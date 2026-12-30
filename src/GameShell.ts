import type { GameAccessibility } from './GameAccessibility';
import { mountMenuNavigation } from './MenuNavigation';
import type { MenuNavigation } from './MenuPad';
import { mountPlayerInput, type PlayerInputMenu } from './PlayerInputMenu';
export type { PlayerInputMenu } from './PlayerInputMenu';
export type { MenuNavigation, MenuPadMapping } from './MenuPad';
import type { GameSaveMenu, PlayerControls } from './GameShellSaves';
import { mountDeviceScore, type DeviceScoreMenu } from './DeviceScoreMenu';
export type { DeviceScoreDisplay, DeviceScoreMenu } from './DeviceScoreMenu';
export * from './GameShellSaves';
/** Display settings are independent of logical scene dimensions. */
export interface GameGraphicsOptions {
  /** Only enable when the host can recreate the viewport. */
  backend?: 'auto' | 'webgpu' | 'webgl2';
  /** Selecting a scale switches to manual unless resolution is independent. */
  profile?: 'manual' | 'performance' | 'balanced' | 'quality' | 'auto';
  /** Supply a default to expose the selector. Original restores authored camera looks. */
  shading?: 'realistic' | 'cel' | 'anime' | 'original';
  shadows?: boolean;
  brightness?: 85 | 100 | 115;
  filter?: 'auto' | 'pixelated';
}
export interface GameDisplaySettings extends GameGraphicsOptions, Partial<GameAccessibility> {
  master: number;
  music: number;
  sfx: number;
  renderScale: number;
}
export interface GameShellOptions extends GameGraphicsOptions {
  /** Enable keyboard and gamepad navigation with a timed resolution preview. */
  navigation?: true | MenuNavigation;
  inputMenu?: PlayerInputMenu;
  /** Initial display resolution before player preferences. Defaults to high. */
  initialResolution?: 'low' | 'medium' | 'high';
  /** Opt in to a player-initiated benchmark in Graphics. Results are advisory. */
  deviceScore?: DeviceScoreMenu;
  controls?: PlayerControls;
  saves?: GameSaveMenu;
  /** Bind a scoped GameAssetDelivery.apply callback, including the game's checkpoint. */
  repair?: () => Promise<'refreshing'|'current'|'deferred'>;
  /** Keep quality when changing resolution. Defaults to true if initialResolution is supplied. */
  independentResolution?: boolean;
  /** Supply {} to expose subtitles, text sizing and reduced motion in the options dialog. */
  accessibility?: Partial<GameAccessibility>;
  /** Optional key for graphics preferences scoped to this game. */
  storageKey?: string;
  title?: string;
  aspectRatio?: number;
  volumes?: Partial<Pick<GameDisplaySettings,'master'|'music'|'sfx'>>;
  onSettings?: (settings: Readonly<GameDisplaySettings>) => void;
  onMenuChange?: (open: boolean) => void;
}
export interface GameShell {
  readonly surface: HTMLElement;
  readonly settings: Readonly<GameDisplaySettings>;
  readonly fullscreen: boolean;
  /** Show plain text from a SubtitleTrack or cue provider. An empty string clears it. */
  setSubtitle?(text: string): void;
  /** Advance the Graphics menu selection from an in-game control. */
  cycleShading(): void;
  setFullscreen(active: boolean): Promise<void>;
  dispose(): void;
}

type GamePreferences = Partial<Omit<GameDisplaySettings,'master'|'music'|'sfx'>>;
const resolutionScales = {high:1, medium:.8, low:.65} as const;
const choices = {
  backend: ['auto','webgpu','webgl2'],
  profile: ['manual','performance','balanced','quality','auto'],
  shading: ['original','realistic','cel','anime'],
  renderScale: [resolutionScales.high,resolutionScales.medium,.75,resolutionScales.low,.5],
  shadows: [true,false],
  brightness: [85,100,115],
  filter: ['pixelated','auto'],
  subtitles: [true,false],
  uiScale: [1,1.25,1.5,2],
  reducedMotion: [true,false],
} as const;

const preferenceKey = (key: string) => 'maverick.graphics.' + key;

/** Inspect only recognized saved settings. No writes. Unavailable or unusable data returns undefined. */
export function readGamePreferences(storageKey: string, owner?: Window | null): Readonly<GamePreferences> | undefined {
  if (!storageKey) return;
  try {
    const view = owner === undefined ? window : owner;
    const raw = view?.localStorage.getItem(preferenceKey(storageKey));
    if (!raw) return;
    const record = JSON.parse(raw);
    if (!record || typeof record !== 'object' || Array.isArray(record)) return;
    const saved: GamePreferences = {};
    for (const key of Object.keys(choices) as (keyof typeof choices)[]) {
      const field = key === 'renderScale' ? 'scale' : key;
      const values: readonly unknown[] = choices[key];
      if (Object.prototype.hasOwnProperty.call(record,field) && values.includes(record[field])) {
        Object.assign(saved,{[key]:record[field]});
      }
    }
    return Object.keys(saved).length ? saved : undefined;
  } catch { return; }
}

const styles = `
[data-maverick-shell] {
  position:relative;display:flex;flex-direction:column;background:#080d15;color:#e9f4ff;
  box-sizing:border-box;width:100%;height:100%;border:1px solid #344457;border-radius:10px;
  font:500 14px/1.4 system-ui,sans-serif;overflow:hidden;color-scheme:dark;container-type:inline-size;
}
[data-maverick-shell][data-full] {position:fixed;inset:0;z-index:2147483646;border:none;border-radius:0;width:100%;height:100%}
[data-maverick-shell] [data-maverick-bar] {background:#172333;display:flex;align-items:center;gap:8px;padding:4px 6px 4px 10px}
[data-maverick-shell][data-full] [data-maverick-bar]{display:none}
[data-maverick-shell] button,[data-maverick-shell] select {
  font:inherit;color:inherit;cursor:pointer;background:#223347;border:1px solid #44576b;
  padding:6px 10px;border-radius:6px;min-height:34px;white-space:nowrap
}
[data-maverick-shell] button:hover {background:#364b60}
[data-maverick-shell] :focus-visible{outline:2px solid #73ead6;outline-offset:2px}
[data-maverick-shell] [data-options]{position:absolute;z-index:10001;top:4px;left:6px;
  font-weight:750;color:#8af0db;background:#142932ed;border-color:#35635e}
[data-maverick-shell][data-full] [data-options]{left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top))}
[data-maverick-shell] [data-title]{margin-left:110px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-maverick-shell] [data-shortcut]{background:transparent;border-color:transparent;color:#c9d9e9}
[data-maverick-shell] [data-shortcut]:hover{background:#304057}
@container (max-width: 390px){[data-maverick-shell] [data-shortcut]{display:none}}
[data-maverick-shell] [data-stage]{flex:1;min-height:0;display:grid;place-items:center;overflow:hidden;container-type:size}
[data-maverick-shell] [data-surface]{isolation:isolate;position:relative;overflow:hidden;width:100%;height:100%}
[data-maverick-shell] [data-surface]>canvas{display:block;border:none;box-sizing:border-box}
[data-maverick-shell] dialog {font:inherit;color:inherit;box-sizing:border-box;width:min(360px,94vw);
  max-height:90dvh;background:#142030;border:1px solid #42556d;border-radius:14px;padding:20px;
  box-shadow:0 12px 60px #0008;overflow:auto}
[data-maverick-shell] dialog::backdrop {background:#030912aa}
[data-maverick-shell] dialog label {display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px;margin:16px 0}
[data-maverick-shell] dialog input {grid-column:1/-1;width:100%;accent-color:#75e2cf;margin:0}
[data-maverick-shell] dialog output {color:#8af0db;font-variant-numeric:tabular-nums}
[data-maverick-shell] dialog strong {font-size:1.2857em}
[data-maverick-shell] dialog>strong {display:block}
[data-maverick-shell] dialog[data-large] label{grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere}
[data-maverick-shell] dialog[data-large] [data-row]{flex-wrap:wrap;overflow-wrap:anywhere}
[data-maverick-shell] dialog select{min-width:0;max-width:100%}
[data-maverick-shell] [data-subtitles]{position:absolute;z-index:10000;bottom:5%;left:50%;transform:translateX(-50%);
  background:#000e;color:#fff;text-align:center;white-space:pre-line;overflow-wrap:anywhere;max-width:92%;
  width:max-content;font-size:1.2em;line-height:1.35;padding:.2em .5em;border-radius:4px;pointer-events:none}
[data-maverick-shell][data-reduced-motion] :is(button,select,dialog){transition:none;animation:none}
[data-maverick-shell] [data-row]{display:flex;align-items:center;justify-content:space-between;gap:6px}
`;

/** Mount a game in the returned surface. Dispose after unmounting the game. */
export function mountGameShell(host: HTMLElement, options: GameShellOptions = {}): GameShell {
  const doc = host.ownerDocument;
  const ratio = options.aspectRatio;
  if (ratio !== undefined && (!Number.isFinite(ratio) || ratio <= 0)) throw RangeError('Invalid aspect ratio');
  const initialScale = resolutionScales[options.initialResolution ?? 'high'];
  if (!Number.isFinite(initialScale)) throw RangeError('Invalid initial resolution');
  const settings: GameDisplaySettings = {master:1,music:1,sfx:1, renderScale:initialScale};
  for (const bus of ['master','music','sfx'] as const) {
    const volume = options.volumes?.[bus] ?? 1;
    if (!Number.isFinite(volume) || volume < 0 || volume > 1) throw RangeError('Invalid '+bus+' volume');
    settings[bus] = volume;
  }
  const root = doc.createElement('div');
  root.dataset.maverickShell = '';
  const add = <K extends keyof HTMLElementTagNameMap>(parent: HTMLElement, tag: K, text = '') => {
    const el = doc.createElement(tag);
    el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  const button = (parent: HTMLElement, label: string, text: string, click: () => void) => {
    const el = add(parent,'button',text);
    el.type = 'button';
    el.setAttribute('aria-label', label);
    el.title = label;
    el.onclick = click;
    return el;
  };
  add(root,'style',styles);
  const controls = options.controls ?? {};
  const launcher = button(root,'Maverick options','Maverick ▾',open);
  launcher.dataset.options = '';
  launcher.setAttribute('aria-haspopup','dialog');
  const bar = add(root,'div');
  bar.dataset.maverickBar = '';
  add(bar,'span',options.title ?? doc.title).dataset.title = '';
  if (controls.audio !== false) button(bar,'Audio settings','Audio',()=>{open();dialog.querySelector('input')?.focus();}).dataset.shortcut = '';
  if (controls.graphics !== false) button(bar,'Graphics settings','Graphics',()=>{open();scale?.focus();}).dataset.shortcut = '';
  if (controls.display !== false) {
    const maximize = button(bar,'Maximize','',toggle);
    maximize.style.cssText='width:42px;display:grid;place-items:center';
    add(maximize,'span').style.cssText='border:1.5px solid currentColor;width:11px;height:10px';
  }
  const stage = add(root,'div');
  stage.dataset.stage = '';
  const surface = add(stage,'div');
  surface.dataset.surface = '';
  if (ratio) {
    surface.style.setProperty('--maverick-aspect', String(ratio));
    surface.style.width = 'min(100%, 100cqh * var(--maverick-aspect))';
    surface.style.height = 'min(100%, 100cqw / var(--maverick-aspect))';
  }
  let subtitle = '';
  const caption = options.accessibility ? add(root,'div') : undefined;
  if (caption) {
    caption.dataset.subtitles = '';
    caption.setAttribute('aria-live','polite');
    caption.setAttribute('aria-atomic','true');
  }
  function setSubtitle(text: string) {
    subtitle = text;
    if (!caption) return;
    const visible = settings.subtitles ? text : '';
    if (caption.textContent !== visible) caption.textContent = visible;
    caption.hidden = !visible;
  }
  const dialog = add(root,'dialog');
  dialog.setAttribute('aria-label','Maverick options');
  const heading = add(dialog,'div');
  heading.dataset.row = '';
  add(heading,'strong','Maverick options');
  button(heading,'Close options','×',()=>dialog.close());
  const refreshSaves = options.saves?.mount(dialog,controls);
  const change = (key: 'master'|'music'|'sfx', value: number) => {
    settings[key] = value;
    options.onSettings?.({...settings});
  };
  if (controls.audio !== false) for (const key of ['master','music','sfx'] as const) {
    const name = {master:'Master volume',music:'Music',sfx:'Sound effects'}[key];
    const label = add(dialog,'label',name);
    const output = add(label,'output');
    const input = add(label,'input');
    input.type = 'range';
    input.setAttribute('aria-label',name);
    input.min = '0'; input.max = '100'; input.value = String(Math.round(settings[key]*100));
    output.value = input.value+'%';
    input.oninput = () => {
      output.value = input.value+'%';
      change(key,input.valueAsNumber/100);
    };
  }
  const store = options.storageKey && preferenceKey(options.storageKey);
  const saved = readGamePreferences(options.storageKey ?? '',doc.defaultView) ?? {};
  const defaults: (()=>void)[] = [];
  let preview: ((keep:boolean)=>void) | undefined;
  let score: ReturnType<typeof mountDeviceScore> | undefined;
  function applyGraphics(notify = true) {
    if (settings.brightness !== undefined) surface.style.filter = settings.brightness === 100 ? '' : 'brightness('+settings.brightness+'%)';
    if (settings.filter) surface.style.imageRendering = settings.filter;
    if (options.accessibility) {
      const scale = settings.uiScale ?? 1;
      root.style.setProperty('--maverick-ui-scale',String(scale));
      dialog.style.fontSize = 14 * scale + 'px';
      if (caption) caption.style.fontSize = 17 * scale + 'px';
      dialog.toggleAttribute('data-large',scale > 1.25);
      root.toggleAttribute('data-reduced-motion',!!settings.reducedMotion);
      setSubtitle(subtitle);
    }
    if (!notify) return;
    score?.invalidate();
    if (store && !preview) {
      const {renderScale,backend,profile,shading,brightness,shadows,filter} = settings;
      const graphics = controls.graphics === false ? {} : {scale:renderScale,backend,profile,shading,brightness,shadows,filter};
      const access = options.accessibility ? {subtitles:settings.subtitles,uiScale:settings.uiScale,reducedMotion:settings.reducedMotion} : {};
      const {renderScale:scale,...other} = saved;
      try { doc.defaultView?.localStorage.setItem(store, JSON.stringify({...other,scale,...graphics,...access})); }
      catch { /* Settings still work without storage. */ }
    }
    options.onSettings?.({...settings});
  }
  function selector<K extends keyof GamePreferences>(key: K, label: string,
    initial: GameDisplaySettings[K], values: readonly GameDisplaySettings[K][], labels: string[]) {
    const title = key==='renderScale'?'Resolution':key==='profile'?'Graphics quality':label;
    const select = add(add(dialog,'label',title),'select');
    select.setAttribute('aria-label',label);
    values.forEach((v,i)=>add(select,'option',labels[i]).value=String(v));
    const set = (value: GameDisplaySettings[K]) => {
      settings[key] = value;
      select.value = String(value);
    };
    const prior = saved[key];
    set(values.find(value=>value===prior) ?? initial);
    if (key !== 'subtitles' && key !== 'reducedMotion' && key !== 'uiScale') defaults.push(()=>set(initial));
    select.onchange = () => {
      if (options.navigation && key==='renderScale' && !preview && dialog.open) {
        const previous=settings.renderScale, quality=settings.profile;
        const row=add(dialog,'div');
        row.dataset.row='';
        const keep=button(row,'Keep resolution','Keep resolution',()=>preview?.(true));
        button(row,'Revert resolution','Revert',()=>preview?.(false));
        const timer=setTimeout(()=>preview?.(false),15000);
        preview=accepted=>{
          clearTimeout(timer);
          preview=undefined;
          row.remove();
          if(!accepted){
            settings.renderScale=previous;
            select.value=String(previous);
            if(profile&&quality){settings.profile=quality;profile.value=quality;}
          }
          if(dialog.open)select.focus();
          applyGraphics();
        };
        keep.focus();
      }
      set(values[select.selectedIndex] ?? initial);
      if (key === 'renderScale' && profile && !(options.independentResolution ?? (options.initialResolution !== undefined))) {
        settings.profile = 'manual';
        profile.value = 'manual';
      }
      applyGraphics();
    };
    return select;
  }
  let shading: HTMLSelectElement | undefined, profile: HTMLSelectElement | undefined, scale: HTMLSelectElement | undefined;
  if (controls.graphics !== false) {
    if (options.shading) {
      const modes = options.shading==='original' ? choices.shading : choices.shading.slice(1);
      shading = selector('shading','Shading',options.shading,modes,modes.map(v=>v==='original'?'Original':v==='anime'?'Anime':v==='cel'?'Cel':'Realistic'));
    }
    if (options.backend) selector('backend','Graphics backend',options.backend,
      choices.backend,['Auto','WebGPU','WebGL2']);
    profile = options.profile && selector('profile','Preview quality',options.profile,
      choices.profile,['Manual','Performance','Balanced','Quality','Auto']);
    scale = selector('renderScale','Render scale',initialScale,choices.renderScale,['High · 100%','Medium · 80%','75%','Low · 65%','50%']);
    if (options.shadows !== undefined) selector('shadows','Shadows',options.shadows,choices.shadows,['On','Off']);
    if (options.brightness !== undefined) selector('brightness','Brightness',options.brightness,choices.brightness,['85%','100%','115%']);
    if (options.filter) selector('filter','Pixel filtering',options.filter,choices.filter,['Pixelated','Smooth']);
    button(dialog,'Reset graphics','Reset graphics',()=>{
      preview?.(false);
      defaults.forEach(reset=>reset());
      applyGraphics();
    }).style.marginBottom='16px';
    if (options.deviceScore) score = mountDeviceScore(dialog,options.deviceScore);
  } else {
    for (const key of ['backend','profile','shading','shadows','brightness','filter'] as const) {
      if (options[key] !== undefined) Object.assign(settings,{[key]:options[key]});
    }
  }
  if (options.accessibility) {
    const { subtitles = true, uiScale = 1, reducedMotion } = options.accessibility;
    const reduced = reducedMotion ?? doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    add(dialog,'strong','Accessibility');
    selector('subtitles','Subtitles',subtitles,choices.subtitles,['On','Off']);
    selector('uiScale','Interface size',uiScale,choices.uiScale,['100%','125%','150%','200%']);
    selector('reducedMotion','Reduced motion',reduced,choices.reducedMotion,['On','Off']);
  }
  const refreshInput=options.inputMenu && controls.input!==false
    ? mountPlayerInput(dialog,options.inputMenu) : undefined;
  applyGraphics(false);
  if (options.repair && controls.repair !== false) {
    const repair = options.repair;
    const action = button(dialog,'Repair game files','Repair game files',async () => {
      action.disabled = true;
      status.textContent = 'Checking game files…';
      try {
        const result = await repair();
        status.textContent = result === 'deferred' ? 'Repair postponed.' :
          result === 'current' ? 'Files are current.' : 'Refreshing game files…';
      } catch { status.textContent = 'Repair failed. Try again.'; }
      finally { action.disabled = false; }
    });
    const status = add(dialog,'p');
    status.setAttribute('role','status');
  }
  let mode: HTMLButtonElement | undefined;
  if (controls.display !== false) {
    const row = add(dialog,'div');
    row.dataset.row = '';
    add(row,'span','Display mode');
    mode = button(row,'Fullscreen','Fullscreen',toggle);
  }
  let fallback = false, disposed = false, pending = false, menu = false;
  const full = () => doc.fullscreenElement === root || fallback;
  function refresh() {
    root.toggleAttribute('data-full',full());
    if (!mode) return;
    mode.textContent = full() ? 'Windowed' : 'Fullscreen';
    mode.setAttribute('aria-label',mode.textContent);
    mode.title = mode.textContent;
  }
  function focusGame() {
    if (!disposed) (surface.querySelector('canvas') ?? launcher).focus({preventScroll:true});
  }
  function open() {
    if (disposed || dialog.open) return;
    refreshSaves?.();
    refreshInput?.();
    launcher.setAttribute('aria-expanded','true');
    dialog.showModal();
    menu = true;
    options.onMenuChange?.(true);
  }
  dialog.onclose = () => {
    score?.cancel();
    if (dialog.open || !menu) return;
    preview?.(false);
    launcher.setAttribute('aria-expanded','false');
    menu = false;
    options.onMenuChange?.(false);
    focusGame();
  };
  async function setFullscreen(active: boolean) {
    if (disposed || pending || active === full()) return;
    pending = true;
    try {
      if (dialog.open) dialog.close();
      if (active) {
        try { await root.requestFullscreen(); }
        catch { fallback = !disposed; }
        if (disposed && doc.fullscreenElement === root) await doc.exitFullscreen();
      } else {
        fallback = false;
        if (doc.fullscreenElement === root) await doc.exitFullscreen();
      }
    } finally {
      pending = false;
      refresh();
      focusGame();
    }
  }
  function toggle() { void setFullscreen(!full()).catch(refresh); }
  const escape = (e: KeyboardEvent) => {
    if (fallback && !dialog.open && e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation(); toggle();
    }
  };
  doc.addEventListener('fullscreenchange',refresh);
  const stopNavigation=options.navigation && mountMenuNavigation(root,dialog,
    options.navigation===true?{}:options.navigation,open,()=>preview?preview(false):dialog.close());
  doc.addEventListener('keydown',escape,true);
  host.appendChild(root);
  return {
    surface, get settings(){ return {...settings}; }, get fullscreen(){return full();},
    setFullscreen, setSubtitle,
    cycleShading() {
      if (disposed || !shading) return;
      shading.selectedIndex = (shading.selectedIndex + 1) % shading.options.length;
      shading.dispatchEvent(new Event('change'));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stopNavigation?.();
      preview?.(false);
      score?.dispose();
      doc.removeEventListener('fullscreenchange',refresh);
      doc.removeEventListener('keydown',escape,true);
      fallback = false;
      if (dialog.open) dialog.close();
      dialog.onclose = null;
      if (doc.fullscreenElement === root) void doc.exitFullscreen().catch(()=>{});
      root.remove();
      if (menu) options.onMenuChange?.(false);
    }
  };
}
