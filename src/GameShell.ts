/** Display settings are independent of logical scene dimensions. */
export interface GameGraphicsOptions {
  /** Expose preview quality choices. Selecting a scale directly switches to manual. */
  profile?: 'manual' | 'performance' | 'balanced' | 'quality' | 'auto';
  /** Supply a default to expose the selector. Original restores authored camera looks. */
  shading?: 'realistic' | 'cel' | 'anime' | 'original';
  shadows?: boolean;
  brightness?: 85 | 100 | 115;
  filter?: 'auto' | 'pixelated';
}
export interface GameDisplaySettings extends GameGraphicsOptions {
  master: number;
  music: number;
  sfx: number;
  renderScale: number;
}
export interface GameShellOptions extends GameGraphicsOptions {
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
  /** Advance the Graphics menu selection from an in-game control. */
  cycleShading(): void;
  setFullscreen(active: boolean): Promise<void>;
  dispose(): void;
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
[data-maverick-shell] dialog strong {font-size:18px}
[data-maverick-shell] [data-row]{display:flex;align-items:center;justify-content:space-between;gap:6px}
`;

/** Mount a game in the returned surface. Dispose after unmounting the game. */
export function mountGameShell(host: HTMLElement, options: GameShellOptions = {}): GameShell {
  const doc = host.ownerDocument;
  const ratio = options.aspectRatio;
  if (ratio !== undefined && (!Number.isFinite(ratio) || ratio <= 0)) throw RangeError('Invalid aspect ratio');
  const settings: GameDisplaySettings = {master:1,music:1,sfx:1, renderScale:1};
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
  const launcher = button(root,'Maverick options','Maverick ▾',open);
  launcher.dataset.options = '';
  launcher.setAttribute('aria-haspopup','dialog');
  const bar = add(root,'div');
  bar.dataset.maverickBar = '';
  add(bar,'span',options.title ?? doc.title).dataset.title = '';
  button(bar,'Audio settings','Audio',()=>{open();dialog.querySelector('input')?.focus();}).dataset.shortcut = '';
  button(bar,'Graphics settings','Graphics',()=>{open();scale.focus();}).dataset.shortcut = '';
  const maximize = button(bar,'Maximize','',toggle);
  maximize.style.cssText='width:42px;display:grid;place-items:center';
  add(maximize,'span').style.cssText='border:1.5px solid currentColor;width:11px;height:10px';
  const stage = add(root,'div');
  stage.dataset.stage = '';
  const surface = add(stage,'div');
  surface.dataset.surface = '';
  if (ratio) {
    surface.style.setProperty('--maverick-aspect', String(ratio));
    surface.style.width = 'min(100%, 100cqh * var(--maverick-aspect))';
    surface.style.height = 'min(100%, 100cqw / var(--maverick-aspect))';
  }
  const dialog = add(root,'dialog');
  dialog.setAttribute('aria-label','Maverick options');
  const heading = add(dialog,'div');
  heading.dataset.row = '';
  add(heading,'strong','Maverick options');
  button(heading,'Close options','×',()=>dialog.close());
  const change = (key: 'master'|'music'|'sfx', value: number) => {
    settings[key] = value;
    options.onSettings?.({...settings});
  };
  for (const key of ['master','music','sfx'] as const) {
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
  const store = options.storageKey && 'maverick.graphics.'+options.storageKey;
  let saved: Partial<GameDisplaySettings> & {scale?: number} = {};
  if (store) {
    try { saved = JSON.parse(doc.defaultView?.localStorage.getItem(store) ?? '{}') || {}; }
    catch { /* Storage can be disabled. */ }
  }
  const defaults: (()=>void)[] = [];
  function applyGraphics(notify = true) {
    if (settings.brightness !== undefined) surface.style.filter = settings.brightness === 100 ? '' : 'brightness('+settings.brightness+'%)';
    if (settings.filter) surface.style.imageRendering = settings.filter;
    if (!notify) return;
    if (store) {
      const {renderScale,profile,shading,brightness,shadows,filter} = settings;
      try { doc.defaultView?.localStorage.setItem(store, JSON.stringify({scale:renderScale,profile,shading,brightness,shadows,filter})); }
      catch { /* Settings still work without storage. */ }
    }
    options.onSettings?.({...settings});
  }
  function selector<K extends keyof GameGraphicsOptions | 'renderScale'>(key: K, label: string,
    initial: GameDisplaySettings[K], values: GameDisplaySettings[K][], labels: string[]) {
    const select = add(add(dialog,'label',label),'select');
    select.setAttribute('aria-label',label);
    values.forEach((v,i)=>add(select,'option',labels[i]).value=String(v));
    const set = (value: GameDisplaySettings[K]) => {
      settings[key] = value;
      select.value = String(value);
    };
    const prior = key === 'renderScale' ? saved.scale : saved[key];
    set(values.find(value=>value===prior) ?? initial);
    defaults.push(()=>set(initial));
    select.onchange = () => {
      set(values[select.selectedIndex] ?? initial);
      if (key === 'renderScale' && profile) {
        settings.profile = 'manual';
        profile.value = 'manual';
      }
      applyGraphics();
    };
    return select;
  }
  let shading: HTMLSelectElement | undefined;
  if (options.shading) {
    const modes: NonNullable<GameGraphicsOptions['shading']>[] = ['realistic','cel','anime'];
    if (options.shading==='original') modes.unshift('original');
    shading = selector('shading','Shading',options.shading,modes,modes.map(v=>v==='original'?'Original':v==='anime'?'Anime':v==='cel'?'Cel':'Realistic'));
  }
  const profile = options.profile && selector('profile','Preview quality',options.profile,
    ['manual','performance','balanced','quality','auto'],['Manual','Performance','Balanced','Quality','Auto']);
  const scale = selector('renderScale','Render scale',1,[1,.8,.75,.65,.5],['100%','80%','75%','65%','50%']);
  if (options.shadows !== undefined) selector('shadows','Shadows',options.shadows,[true,false],['On','Off']);
  if (options.brightness !== undefined) selector('brightness','Brightness',options.brightness,[85,100,115],['85%','100%','115%']);
  if (options.filter) selector('filter','Pixel filtering',options.filter,['pixelated','auto'],['Pixelated','Smooth']);
  button(dialog,'Reset graphics','Reset graphics',()=>{
    defaults.forEach(reset=>reset());
    applyGraphics();
  }).style.marginBottom='16px';
  applyGraphics(false);
  const row = add(dialog,'div');
  row.dataset.row = '';
  add(row,'span','Display mode');
  const mode = button(row,'Fullscreen','Fullscreen',toggle);
  let fallback = false, disposed = false, pending = false, menu = false;
  const full = () => doc.fullscreenElement === root || fallback;
  function refresh() {
    root.toggleAttribute('data-full',full());
    mode.textContent = full() ? 'Windowed' : 'Fullscreen';
    mode.setAttribute('aria-label',mode.textContent);
    mode.title = mode.textContent;
  }
  function focusGame() {
    if (!disposed) (surface.querySelector('canvas') ?? launcher).focus({preventScroll:true});
  }
  function open() {
    if (disposed || dialog.open) return;
    launcher.setAttribute('aria-expanded','true');
    dialog.showModal();
    menu = true;
    options.onMenuChange?.(true);
  }
  dialog.onclose = () => {
    if (dialog.open || !menu) return;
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
  doc.addEventListener('keydown',escape,true);
  host.appendChild(root);
  return {
    surface, get settings(){ return {...settings}; }, get fullscreen(){return full();},
    setFullscreen,
    cycleShading() {
      if (disposed || !shading) return;
      shading.selectedIndex = (shading.selectedIndex + 1) % shading.options.length;
      shading.dispatchEvent(new Event('change'));
    },
    dispose() {
      if (disposed) return;
      disposed = true;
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
