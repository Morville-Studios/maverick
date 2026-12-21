import { Game, UIButton, UILabel, UICheckbox, mountManagedUI, type GameMouseEvent, type SystemPerformance } from '@morvillestudios/maverick';
import { getManagedUILayout, getStartupSceneId, registerProject } from '../generated/registerProject';
import { configureInput } from './InputPreset';
import { World } from './World';
import { StarterScene } from '../content/scenes/StarterScene';

/** A small Maverick-owned management game using indexed maps and managed screens. */
export class MyGame extends Game {
  readonly world = new World(id => this.Scenes.get(id));
  private base: ReturnType<typeof mountManagedUI> | null = null;
  private overlay: ReturnType<typeof mountManagedUI> | null = null;
  private saveMode: 'save' | 'load' = 'save';
  private confirmation: ReturnType<typeof mountManagedUI> | null = null;
  private pendingSlot?: number;
  private noRoute = false;
  private hudId = '';

  constructor() {
    super({ name: 'Maverick Market', viewport: { renderer: 'three', width: 640, height: 360, bgColor: '#0f172a' },
      accessibilityHost: typeof document === 'undefined' ? undefined : document.getElementById('maverick-accessibility') ?? undefined });
  }
  onReady(): void { configureInput(this); if (!this.Scenes.has('starter')) registerProject(this); this.Scenes.switchTo(getStartupSceneId(), this); }
  onDisengaged(): void { this.closeScreens(); }
  closeScreens(): void { this.closeOverlay(); this.base?.dispose(); this.base = null; this.hudId = ''; }
  private dismissConfirmation(): void {
    this.confirmation?.dispose();
    this.confirmation = null;
    this.pendingSlot = undefined;
  }
  private closeOverlay(): void { this.dismissConfirmation(); this.overlay?.dispose(); this.overlay = null; }
  private screen(id: string): ReturnType<typeof mountManagedUI> {
    const commands: Record<string, (value: string | number | boolean | undefined) => void> = {
      start: () => { this.world.start(); this.Scenes.switchTo('starter', this); },
      inventory: () => this.openOverlay('inventory'), settings: () => this.openOverlay('settings'),
      travel: () => { const target = this.world.state.map === 'starter' ? 'market' : 'starter'; this.world.travel(target); this.Scenes.switchTo(target, this); },
      'save-menu': () => { this.saveMode = 'save'; this.openOverlay('saves'); },
      'load-menu': () => { this.saveMode = 'load'; this.openOverlay('saves'); },
      close: () => this.closeOverlay(),
      walk: () => { this.noRoute = !this.world.walkToStore(); this.refreshHud(); },
      interact: () => { this.world.interact(); this.refreshHud(); },
      cancel: () => this.dismissConfirmation(),
      replace: () => {
        const slot = this.pendingSlot;
        this.dismissConfirmation();
        if (slot !== undefined) this.selectSlot(slot, true);
      },
      night: value => { this.world.state.night = Boolean(value); },
    };
    for (let slot = 1; slot <= 5; slot++) commands[`slot-${slot}`] = () => this.selectSlot(slot);
    return mountManagedUI(this, getManagedUILayout(id), { commands, liveLabels: ['objective', 'supplies', 'status'], accessibilityHost: this.Config.accessibilityHost });
  }
  private selectSlot(slot: number, confirmed = false): void {
    const status = this.overlay?.nodes.get('status');
    if (this.saveMode === 'save') {
      if (!confirmed && this.world.occupied(slot)) {
        this.pendingSlot = slot;
        this.confirmation = this.screen('overwrite');
        const prompt = this.confirmation.nodes.get('prompt');
        if (prompt instanceof UILabel) prompt.text = `Replace save in slot ${slot}?`;
        return;
      }
      try { this.world.save(slot); }
      catch { if (status instanceof UILabel) status.text = `Cannot write slot ${slot}`; return; }
      this.closeOverlay();
      return;
    }
    let loaded: boolean;
    try { loaded = this.world.load(slot); }
    catch { if (status instanceof UILabel) status.text = `Cannot load slot ${slot}`; return; }
    if (!loaded) {
      if (status instanceof UILabel) status.text = `Slot ${slot} is empty`;
      return;
    }
    this.closeScreens();
    this.Scenes.switchTo(this.world.state.map, this);
  }
  showTitle(): void { this.closeScreens(); this.base = this.screen('title'); }
  showHud(): void { this.closeScreens(); this.noRoute = false; this.hudId = (this.Viewport.Config.width ?? 640) < 520 ? 'hud-compact' : 'hud'; this.base = this.screen(this.hudId); this.refreshHud(); }
  private openOverlay(id: string): void {
    this.closeOverlay(); this.overlay = this.screen(id);
    const contents = this.overlay.nodes.get('contents'); if (contents instanceof UILabel) contents.text = `Supplies: ${this.world.state.supplies}`;
    const deliveries = this.overlay.nodes.get('deliveries');
    if (deliveries instanceof UILabel) deliveries.text = `Delivered: ${this.world.state.deliveries}`;
    const night = this.overlay.nodes.get('night'); if (night instanceof UICheckbox) night.checked = this.world.state.night;
    const status = this.overlay.nodes.get('status'); if (status instanceof UILabel) status.text = this.saveMode === 'save' ? 'Choose a slot to save' : 'Choose a slot to load';
  }
  refreshHud(): void {
    const { map, col, row, supplies, deliveries } = this.world.state;
    const label = this.base?.nodes.get('supplies');
    if (label instanceof UILabel) label.text = `${map === 'starter' ? 'Farm' : 'Market'} · Supplies: ${supplies} (${col},${row})`;
    const objective = this.base?.nodes.get('objective');
    if (this.world.nearStore || this.world.route.length) this.noRoute = false;
    if (objective instanceof UILabel) objective.text = this.noRoute ? 'No route to the store'
      : this.world.nearStore ? (map === 'starter' ? 'At store · Collect supplies' : 'At store · Delivered: ' + deliveries)
      : map === 'starter'
      ? 'Collect supplies beside the gold store'
      : `Delivered: ${deliveries} · Trade at the gold store`;
    const button = this.base?.nodes.get('interact');
    if (button instanceof UIButton) {
      button.label = map === 'starter' ? 'Collect' : 'Deliver';
      button.enabled = this.world.nearStore && (map === 'starter' || supplies > 0);
    }
  }
  onMouseClick(event: GameMouseEvent): void { const scene = this.Scenes.Current; if (scene instanceof StarterScene) scene.selectPoint(this, event.x, event.y); }
  onUpdate(dt: number): void {
    super.onUpdate(dt);
    const nextHud = (this.Viewport.Config.width ?? 640) < 520 ? 'hud-compact' : 'hud';
    if (this.hudId && this.hudId !== nextHud && !this.UI.HasModal) { this.base?.dispose(); this.hudId = nextHud; this.base = this.screen(nextHud); this.refreshHud(); }
    this.base?.update(dt); this.overlay?.update(dt); this.confirmation?.update(dt);
  }
  onDraw(dt: number, perf: SystemPerformance): void { this.Viewport.clear(); super.onDraw(dt, perf); this.UI.draw(this.Viewport); }
}
