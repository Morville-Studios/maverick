import type { Game } from './Game';
import type { GameLog } from './GameLog';
import { Scene } from './Scene';
import { mountManagedUI, type ManagedUILayoutData, type ManagedUICommand } from './ManagedUILayout';
import { UILabel } from './UI';

/** Data-only scene that owns one managed UI layout and forwards its commands to visual rules. */
export class ManagedVisualScene extends Scene {
  private mountedUi: ReturnType<typeof mountManagedUI> | null = null;

  constructor(logger: GameLog, id: string, private readonly game: Game,
    private readonly layout: ManagedUILayoutData, private readonly behaviorIds: readonly string[]) {
    super(logger, { id });
  }

  override activateVisualBehaviors(): void {
    if (this.mountedUi) return;
    super.activateVisualBehaviors();
    try {
      const commands: Record<string, ManagedUICommand> = {};
      for (const node of this.layout.nodes) if (node.command) {
        commands[node.command] = () => {
          for (const id of this.behaviorIds) this.getVisualBehavior(id)?.emit(node.command!);
        };
      }
      for (const node of this.layout.nodes) for (const choice of node.choices ?? []) {
        commands[choice.command] = () => {
          for (const id of this.behaviorIds) this.getVisualBehavior(id)?.emit(choice.command);
        };
      }
      this.mountedUi = mountManagedUI(this.game, this.layout, { commands, accessibilityHost: this.game.Config.accessibilityHost });
    } catch (error) {
      super.deactivateVisualBehaviors();
      throw error;
    }
  }

  override deactivateVisualBehaviors(): void {
    this.mountedUi?.dispose();
    this.mountedUi = null;
    super.deactivateVisualBehaviors();
  }

  override onUpdate(game: Game, deltaSeconds: number): void {
    super.onUpdate(game, deltaSeconds);
    this.mountedUi?.update(deltaSeconds);
  }

  override onDraw(game: Game, deltaSeconds: number): void {
    super.onDraw(game, deltaSeconds);
    this.refreshVisualLabels();
    game.UI.draw(game.Viewport);
  }

  /** @internal Synchronizes attached visual variables before UI drawing. */
  refreshVisualLabels(): void {
    for (const node of this.layout.nodes) if (node.variableBinding) {
      const [behaviorId, variableId] = node.variableBinding.split('.');
      const runner = this.getVisualBehavior(behaviorId);
      const label = this.mountedUi?.nodes.get(node.id);
      if (!runner || !(label instanceof UILabel)) throw new Error(`Visual UI ${this.Id}/${node.id}: unavailable binding ${node.variableBinding}`);
      label.text = (node.text ?? '') + String(runner.get(variableId));
    }
  }
}
