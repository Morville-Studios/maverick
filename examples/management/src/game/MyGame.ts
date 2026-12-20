import { Game, UILabel, UICheckbox, mountManagedUI, type GameMouseEvent, type SystemPerformance } from '@morvillestudios/maverick';
import { getManagedUILayout, getStartupSceneId, registerProject } from '../generated/registerProject';
import { configureInput } from './InputPreset';
import { World } from './World';
import { StarterScene } from '../content/scenes/StarterScene';

/** A small Maverick-owned management game using indexed maps and managed screens. */
export class MyGame extends Game {
  readonly world = new World();
  private base: ReturnType<typeof mountManagedUI> | null = null;
  private overlay: ReturnType<typeof mountManagedUI> | null = null;
  private saveMode: 'save' | 'load' = 'save';
  private hudId = '';

  constructor() {
    super({ name: 'Maverick Market', viewport: { width: 640, height: 360, bgColor: '#0f172a' },
      accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });
  }
  onReady(): void { configureInput(this); if (!this.Scenes.has('starter')) registerProject(this); this.Scenes.switchTo(getStartupSceneId(), this); }
  onDisengaged(): void { this.closeScreens(); }
  closeScreens(): void { this.overlay?.dispose(); this.overlay = null; this.base?.dispose(); this.base = null; this.hudId = ''; }
  private closeOverlay(): void { this.overlay?.dispose(); this.overlay = null; }
  private screen(id: string): ReturnType<typeof mountManagedUI> {
    const commands: Record<string, (value: string | number | boolean | undefined) => void> = {
      start: () => { this.world.travel('starter'); this.Scenes.switchTo('starter', this); },
      inventory: () => this.openOverlay('inventory'), settings: () => this.openOverlay('settings'),
      travel: () => { const target = this.world.state.map === 'starter' ? 'market' : 'starter'; this.world.travel(target); this.Scenes.switchTo(target, this); },
      'save-menu': () => { this.saveMode = 'save'; this.openOverlay('saves'); },
      'load-menu': () => { this.saveMode = 'load'; this.openOverlay('saves'); },
      close: () => this.closeOverlay(),
      night: value => { this.world.state.night = Boolean(value); },
    };
    for (let slot = 1; slot <= 5; slot++) commands[`slot-${slot}`] = () => {
      if (this.saveMode === 'save') { this.world.save(slot); this.closeOverlay(); }
      else if (this.world.load(slot)) { const target = this.world.state.map; this.closeScreens(); this.Scenes.switchTo(target, this); }
      else { const label = this.overlay?.nodes.get('status'); if (label instanceof UILabel) label.text = `Slot ${slot} is empty`; }
    };
    return mountManagedUI(this, getManagedUILayout(id), { commands, accessibilityHost: this.Config.accessibilityHost });
  }
  showTitle(): void { this.closeScreens(); this.base = this.screen('title'); }
  showHud(): void { this.closeScreens(); this.hudId = (this.Viewport.Config.width ?? 640) < 520 ? 'hud-compact' : 'hud'; this.base = this.screen(this.hudId); this.refreshHud(); }
  private openOverlay(id: string): void {
    this.closeOverlay(); this.overlay = this.screen(id);
    const contents = this.overlay.nodes.get('contents'); if (contents instanceof UILabel) contents.text = `Supplies: ${this.world.state.supplies}`;
    const night = this.overlay.nodes.get('night'); if (night instanceof UICheckbox) night.checked = this.world.state.night;
    const status = this.overlay.nodes.get('status'); if (status instanceof UILabel) status.text = this.saveMode === 'save' ? 'Choose a slot to save' : 'Choose a slot to load';
  }
  refreshHud(): void { const label = this.base?.nodes.get('supplies'); if (label instanceof UILabel) label.text = `${this.world.state.map === 'starter' ? 'Farm' : 'Market'} · Supplies: ${this.world.state.supplies} (${this.world.state.col},${this.world.state.row})`; }
  onMouseClick(event: GameMouseEvent): void { const scene = this.Scenes.Current; if (scene instanceof StarterScene) scene.selectPoint(this, event.x, event.y); }
  onUpdate(dt: number): void {
    super.onUpdate(dt);
    const nextHud = (this.Viewport.Config.width ?? 640) < 520 ? 'hud-compact' : 'hud';
    if (this.hudId && this.hudId !== nextHud && !this.UI.HasModal) { this.base?.dispose(); this.hudId = nextHud; this.base = this.screen(nextHud); this.refreshHud(); }
    this.base?.update(dt); this.overlay?.update(dt);
  }
  onDraw(dt: number, perf: SystemPerformance): void { this.Viewport.clear(); super.onDraw(dt, perf); this.UI.draw(this.Viewport); }
}
