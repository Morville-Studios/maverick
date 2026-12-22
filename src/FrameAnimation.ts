import { boundsOverlap2D } from './CollisionSets';
import { CollisionBox } from './CollisionBox';
import { GameElement } from './GameElement';
import { AnimationClip, AnimationPlayer } from './SpriteAnimation';

/** Authored rectangle in pixels relative to a cropped sprite frame. */
export interface FrameRegion {
  id: string;
  role: 'body' | 'hurt' | 'hit' | 'trigger' | 'interaction';
  x: number;
  y: number;
  width: number;
  height: number;
  enabled?: boolean;
  /** Optional unsigned 32-bit frame-contact layer, overriding the element layer. */
  layer?: number;
  /** Optional unsigned 32-bit frame-contact mask, overriding the element mask. */
  mask?: number;
}

/** A stable, nonuniform crop and its collision/interaction regions. */
export interface SpriteFrame {
  id: string;
  rect: { x: number; y: number; width: number; height: number };
  pivot: { x: number; y: number };
  regions: FrameRegion[];
}

/** Opt-in managed spritesheet v1 metadata; `asset` is owned by the project index. */
export interface FrameSheet {
  schemaVersion: 1;
  id: string;
  image: { width: number; height: number };
  renderScale: number;
  frames: SpriteFrame[];
}

/** World-space AABB resolved from one authored frame region. */
export interface WorldFrameRegion extends FrameRegion {
  frameId: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Converts an authored region using the same pivot, flip and scale as managed sprite drawing. */
export function frameRegionToWorld(element: GameElement, sheet: FrameSheet, frame: SpriteFrame, region: FrameRegion): WorldFrameRegion {
  if ((element.Config.rotation ?? 0) !== 0) throw new Error(`Frame regions do not support rotation on '${element.Config.name}'.`);
  return frameRegionToWorldAt(element.getWorldPosition(), sheet, frame, region, {
    flipX: element.Config.flipX, flipY: element.Config.flipY, spriteScale: element.Config.spriteScale,
  });
}

/** Pure world transform for simulations that keep their own actor state. */
export function frameRegionToWorldAt(
  origin: { x: number; y: number }, sheet: FrameSheet, frame: SpriteFrame, region: FrameRegion,
  options: { flipX?: boolean; flipY?: boolean; spriteScale?: number } = {},
): WorldFrameRegion {
  const instanceScale = options.spriteScale ?? 1;
  if (!Number.isFinite(sheet.renderScale) || sheet.renderScale <= 0 || !Number.isFinite(instanceScale) || instanceScale <= 0) throw new Error(`Invalid sprite scale for frame '${sheet.id}/${frame.id}'.`);
  const scale = sheet.renderScale * instanceScale;
  return {
    ...region,
    frameId: `${sheet.id}/${frame.id}`,
    x: origin.x + (options.flipX ? frame.pivot.x - region.x - region.width : region.x - frame.pivot.x) * scale,
    y: origin.y + (options.flipY ? frame.pivot.y - region.y - region.height : region.y - frame.pivot.y) * scale,
    width: region.width * scale,
    height: region.height * scale,
  };
}

/** Role-filtered, inclusive-edge AABB contact with caller-owned layer/mask policy. */
export function frameRegionsOverlap(
  left: readonly WorldFrameRegion[], right: readonly WorldFrameRegion[],
  leftRole: FrameRegion['role'], rightRole: FrameRegion['role'],
  leftLayer = 1, leftMask = 0xffffffff, rightLayer = 1, rightMask = 0xffffffff
): boolean {
  for (const a of left) {
    if (a.role !== leftRole || a.enabled === false) continue;
    for (const b of right) {
      if (b.role !== rightRole || b.enabled === false) continue;
      if (((a.layer ?? leftLayer) & (b.mask ?? rightMask)) === 0 || ((b.layer ?? rightLayer) & (a.mask ?? leftMask)) === 0) continue;
      if (boundsOverlap2D(a.x, a.y, a.x + a.width, a.y + a.height, b.x, b.y, b.x + b.width, b.y + b.height)) return true;
    }
  }
  return false;
}

/** Advances sprite and authored regions together when called from a fixed-step object update. */
export class FrameAnimationController {
  readonly Player = new AnimationPlayer();
  private readonly owner = Symbol('frame-body');
  private readonly frames = new Map<string, SpriteFrame>();
  private readonly initialSprite: string | undefined;
  private currentFrame: SpriteFrame | null = null;
  private disposed = false;

  constructor(private readonly element: GameElement, readonly Sheet: FrameSheet, clips: readonly AnimationClip[]) {
    this.initialSprite = element.Config.sprite;
    for (const frame of Sheet.frames) this.frames.set(`${Sheet.id}/${frame.id}`, frame);
    for (const clip of clips) {
      if ([clip.frames, ...Object.values(clip.directions ?? {})].some(sequence => sequence.some(id => !this.frames.has(id)))) throw new Error(`Animation clip '${clip.id}' references a frame outside sheet '${Sheet.id}'.`);
      this.Player.addClip(clip);
    }
  }

  /** Selects a clip and its first frame immediately. */
  play(id: string, restart = false, direction = 'default'): void {
    this.ensureActive();
    this.Player.play(id, restart, direction);
    this.syncFrame();
  }

  /** Advances by fixed-step seconds; call before movement and overlap queries. */
  update(dtSeconds: number): void {
    this.ensureActive();
    this.Player.update(dtSeconds);
    this.syncFrame();
  }

  get CurrentFrameId(): string | null { return this.Player.CurrentFrame; }
  get FrameIndex(): number { return this.Player.FrameIndex; }
  get CurrentDirection(): string { return this.Player.CurrentDirection; }
  get ActiveEventIds(): string[] { return this.Player.ActiveEvents.map(event => event.id); }

  /** Game-owned cue hook; called by the fixed-step player when a window begins. */
  set onEvent(callback: AnimationPlayer['onEvent']) { this.Player.onEvent = callback; }

  /** Selects a directional frame list and immediately updates the sprite and body regions. */
  setDirection(direction: string): void {
    this.ensureActive();
    this.Player.setDirection(direction);
    this.syncFrame();
  }

  /** Current authored regions in world pixels; body and role regions remain distinct. */
  get WorldRegions(): WorldFrameRegion[] {
    this.ensureActive();
    if (!this.currentFrame) return [];
    return this.currentFrame.regions.filter(region => region.enabled !== false)
      .map(region => frameRegionToWorld(this.element, this.Sheet, this.currentFrame!, region));
  }

  /** Removes only this controller's body boxes and stops its animation. */
  dispose(): void {
    if (this.disposed) return;
    this.element.Config.collisions?.replaceOwnedBoxes(this.owner, []);
    if (this.element.Config.sprite === this.Player.CurrentFrame) this.element.Config.sprite = this.initialSprite;
    this.Player.stop();
    this.currentFrame = null;
    this.disposed = true;
  }

  private ensureActive(): void {
    if (this.disposed) throw new Error('FrameAnimationController is disposed.');
  }

  private syncFrame(): void {
    const id = this.Player.CurrentFrame;
    if (!id) return;
    const frame = this.frames.get(id);
    if (!frame) throw new Error(`Unknown managed sprite frame '${id}'.`);
    const body = frame.regions.filter(region => region.role === 'body' && region.enabled !== false)
      .map(region => {
        const world = frameRegionToWorld(this.element, this.Sheet, frame, region);
        const origin = this.element.getWorldPosition();
        return new CollisionBox(this.element, {
          xOffset: world.x - origin.x, yOffset: world.y - origin.y,
          width: world.width, height: world.height, color: '#22c55e',
        });
      });
    this.element.Config.collisions?.replaceOwnedBoxes(this.owner, body);
    this.element.Config.sprite = id;
    this.currentFrame = frame;
  }
}
