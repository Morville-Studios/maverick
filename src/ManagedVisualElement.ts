import { GameElement, GameElementConfig } from './GameElement';
import type { Game } from './Game';
import type { GameLog } from './GameLog';
import { FrameAnimationController, frameRegionToWorld, type FrameSheet } from './FrameAnimation';
import type { AnimationClip } from './SpriteAnimation';
import { CollisionBox } from './CollisionBox';

/** Maverick-owned scene object for projects whose objects are authored entirely as data. */
export class ManagedVisualElement extends GameElement {
  /** Scene-owned bridge for named animation cues; no listener is installed by the element. */
  onAnimationEvent?: (id: string) => void;
  private animation: FrameAnimationController | null = null;
  private readonly staticBodyOwner = Symbol('managed-static-body');
  private frameSheets = new Map<string, FrameSheet>();
  private staticFrameKey: string | null = null;
  constructor(logger: GameLog, config: GameElementConfig, state: Record<string, unknown> = {}) {
    super(logger, config, state);
  }

  onUpdate(_game: Game, deltaSeconds: number): void {
    if (this.animation) this.animation.update(deltaSeconds);
    else this.syncStaticBody();
  }

  /** Registers authored frame metadata for static body regions and later visual clip actions. */
  configureManagedFrames(sheets: readonly FrameSheet[]): void {
    this.frameSheets = new Map(sheets.map(sheet => [sheet.id, sheet]));
    this.staticFrameKey = null;
    if (!this.animation) this.syncStaticBody();
  }

  /** Starts a checked managed clip and applies its first frame and body regions. */
  playManagedAnimation(sheet: FrameSheet, clip: AnimationClip, restart = false, direction = 'default'): void {
    if (this.animation?.Sheet.id === sheet.id && this.animation.Player.CurrentClipId === clip.id) {
      this.animation.play(clip.id, restart, direction);
      return;
    }
    this.animation?.dispose();
    this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner, []);
    this.staticFrameKey = null;
    this.animation = new FrameAnimationController(this, sheet, [clip]);
    this.animation.onEvent = (_clipId, cue) => this.onAnimationEvent?.(cue.id);
    this.animation.play(clip.id, false, direction);
    this.Config.collisions!.Active = true;
  }

  /** Stops clip playback before selecting a frame directly. */
  setManagedFrame(frame: string): void {
    this.animation?.dispose();
    this.animation = null;
    this.Config.sprite = frame;
    this.staticFrameKey = null;
    this.syncStaticBody();
  }

  get CurrentManagedClipId(): string | null { return this.animation?.Player.CurrentClipId ?? null; }

  private syncStaticBody(): void {
    const sprite = this.Config.sprite ?? '';
    const key = `${sprite}|${this.Config.spriteScale ?? 1}|${this.Config.flipX ?? false}|${this.Config.flipY ?? false}`;
    if (key === this.staticFrameKey) return;
    const separator = sprite.indexOf('/');
    const sheet = this.frameSheets.get(sprite.slice(0, separator));
    const frame = sheet?.frames.find(candidate => candidate.id === sprite.slice(separator + 1));
    const origin = this.getWorldPosition();
    const boxes = sheet && frame ? frame.regions.filter(region => region.role === 'body' && region.enabled !== false)
      .map(region => {
        const world = frameRegionToWorld(this, sheet, frame, region);
        return new CollisionBox(this, { xOffset: world.x - origin.x, yOffset: world.y - origin.y,
          width: world.width, height: world.height, color: '#22c55e' });
      }) : [];
    this.Config.collisions?.replaceOwnedBoxes(this.staticBodyOwner, boxes);
    if (boxes.length) this.Config.collisions!.Active = true;
    this.staticFrameKey = key;
  }

  onDraw(game: Game, _deltaSeconds: number): void {
    if (this.Config.sprite) return game.Viewport.drawElement(this);
    const pos = this.getWorldPosition(), size = this.Config.size!;
    const color = typeof this.State.color === 'string' ? this.State.color : '#38bdf8';
    game.Viewport.drawRect(pos.x, pos.y, size.width * size.scale, size.height * size.scale, color);
  }
}
