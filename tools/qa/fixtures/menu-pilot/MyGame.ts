import { Game, LocalizationManager, SaveManager, UILabel, UIProgressBar, mountManagedUI, type ManagedUIValue } from '@morvillestudios/maverick';
import { getManagedUILayout, getStartupSceneId, registerProject } from '../generated/registerProject';

type Screen = 'title' | 'playing' | 'pause' | 'settings' | 'save-load';
type SaveData = { score: number; health: number; locale: string };

/** A disposable game pilot. Layouts come from the managed project, rules stay in typed code. */
export class MyGame extends Game {
  private readonly locales = new LocalizationManager('en', 'en');
  private readonly saves = new SaveManager('maverick-menu-pilot');
  private uiHandle: ReturnType<typeof mountManagedUI> | null = null;
  private screen: Screen = 'title';
  private settingsReturn: Screen = 'title';
  private score = 0;
  private health = 1;
  private slot = 'slot-1';
  private muted = false;

  constructor() {
    super({ name: 'MenuPilot', viewport: { width: 640, height: 360, bgColor: '#0f172a' } });
    this.locales.loadLocale('en', { title: 'Maverick Menu Pilot', play: 'Play', settings: 'Settings', paused: 'Paused', resume: 'Resume', quit: 'Quit to title', back: 'Back', save: 'Save', load: 'Load', slot: 'Save slot', language: 'Language', score: 'Score' });
    this.locales.loadLocale('fil', { title: 'Maverick Menu Pilot', play: 'Maglaro', settings: 'Mga setting', paused: 'Nakahinto', resume: 'Ituloy', quit: 'Bumalik sa simula', back: 'Bumalik', save: 'I-save', load: 'I-load', slot: 'Puwang', language: 'Wika', score: 'Puntos' });
    this.Input.bindAction('menu-next', [{ gamepadButton: 13 }]);
    this.Input.bindAction('menu-previous', [{ gamepadButton: 12 }]);
    this.Input.bindAction('menu-confirm', [{ gamepadButton: 0 }]);
    this.Input.bindAction('menu-pause', ['Escape', { gamepadButton: 9 }]);
    this.Input.bindAction('score', ['s', { gamepadButton: 2 }]);
  }

  get PilotState() { return { screen: this.screen, score: this.score, health: this.health, locale: this.locales.Locale, slot: this.slot, muted: this.muted }; }

  onReady(): void {
    registerProject(this);
    this.Scenes.switchTo(getStartupSceneId(), this);
    this.show('title');
  }

  private show(screen: Screen): void {
    this.uiHandle?.dispose();
    this.uiHandle = null;
    this.screen = screen;
    const id = screen === 'playing' ? 'hud' : screen;
    const layout = getManagedUILayout(id);
    const commands: Record<string, (value: ManagedUIValue) => void> = {
      'start-game': () => this.show('playing'),
      'open-settings': () => { this.settingsReturn = this.screen; this.show('settings'); },
      'close-settings': () => this.show(this.settingsReturn),
      'resume-game': () => this.show('playing'),
      'quit-to-title': () => this.show('title'),
      'open-save-load': () => this.show('save-load'),
      'close-save-load': () => this.show('pause'),
      'set-music-volume': () => {},
      'set-muted': value => { this.muted = Boolean(value); },
      'set-locale-en': () => { this.locales.setLocale('en'); this.show('settings'); },
      'set-locale-fil': () => { this.locales.setLocale('fil'); this.show('settings'); },
      'select-slot': value => { if (typeof value === 'string' && value.trim()) this.slot = value.trim(); },
      'save-slot': () => { this.saves.save<SaveData>(this.slot, { score: this.score, health: this.health, locale: this.locales.Locale }); },
      'load-slot': () => { const data = this.saves.load<SaveData>(this.slot)?.data; if (data) { this.score = data.score; this.health = data.health; this.locales.setLocale(data.locale); this.show('playing'); } },
    };
    this.uiHandle = mountManagedUI(this, layout, { commands, resolveText: key => this.locales.t(key) });
    this.refreshHud();
  }

  private refreshHud(): void {
    if (this.screen !== 'playing') return;
    const score = this.uiHandle?.nodes.get('score');
    if (score instanceof UILabel) score.text = `${this.locales.t('score')}: ${this.score}`;
    const health = this.uiHandle?.nodes.get('health');
    if (health instanceof UIProgressBar) health.Value = this.health;
  }

  onUpdate(deltaSeconds: number): void {
    if (this.Input.isActionJustPressed('menu-next')) this.UI.focusNext();
    if (this.Input.isActionJustPressed('menu-previous')) this.UI.focusNext(true);
    if (this.Input.isActionJustPressed('menu-confirm')) this.UI.handleKeyDown('Enter');
    if (this.Input.isActionJustPressed('menu-pause')) {
      if (this.screen === 'playing') this.show('pause');
      else if (this.screen === 'pause') this.show('playing');
    }
    if (this.screen === 'playing') {
      super.onUpdate(deltaSeconds);
      if (this.Input.isActionJustPressed('score')) { this.score += 10; this.health = Math.max(0, this.health - 0.1); this.refreshHud(); }
    }
  }

  onDisengaged(): void { this.uiHandle?.dispose(); this.uiHandle = null; }
}
