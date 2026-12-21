import { CollisionBox, type CollisionBoxConfig } from './CollisionBox';
import { boxesOverlap } from './CollisionSets';
import { frameRegionToWorld, type FrameSheet, type SpriteFrame } from './FrameAnimation';
import type { GameElement } from './GameElement';

type Point2D = { x: number; y: number };
type LocalPose = {
  readonly offset: readonly number[];
  readonly rotation: number | readonly number[];
  readonly geometry: { readonly kind: string; readonly size?: readonly number[]; readonly radius?: number };
};

/** Read-only subset of validatePhysics output. Validate and bind the asset before sampling. */
export interface PhysicsSnapshot2D {
  readonly descriptor: {
    readonly format: 'maverick.physics';
    readonly version: 1;
    readonly dimension: '2d' | '3d';
    readonly units: 'px' | 'm';
    readonly assetId: string;
    readonly bindingId: string;
    readonly shapes: readonly (LocalPose & { id: string; anchor: string; role: string; region?: string })[];
    readonly tracks: readonly {
      shapeId: string; clipId: string;
      enabled: readonly { start: number; end: number }[];
      keys: readonly (LocalPose & { frame: number })[];
    }[];
  };
  readonly profile: {
    id: string; shapes: readonly string[]; constraints: readonly string[];
    channels: readonly { authority: string }[];
  };
  readonly masks: readonly { id: string; group: number; accepts: number }[];
}

/** Unwrapped clip frames. Use a new action ID on interruption or restart. */
export interface PhysicsAction2D {
  id: string;
  clipId: string;
  frames: number;
  frame: number;
  previousFrame?: number;
  loop?: boolean;
}

export interface PhysicsInstance2D {
  id: string;
  element: GameElement;
  snapshot: PhysicsSnapshot2D;
  action?: PhysicsAction2D;
  /** Offsets from the pivot in unscaled logical pixels. Supply bone positions at sample time. */
  anchors?: ReadonlyMap<string, Point2D>;
  renderScale?: number;
  surfaces?: ReadonlyMap<string, Pick<CollisionBoxConfig, 'oneWay' | 'slope'>>;
}

export interface PhysicsShape2D {
  instance: string;
  shape: string;
  role: string;
  region?: string;
  action?: string;
  profile: string;
  asset: string;
  layer: number;
  mask: number;
  box: CollisionBox;
}

/** Pure preview. Boxes follow the element like legacy CollisionBox instances. */
export function samplePhysics2D(input: PhysicsInstance2D, progress = 1): PhysicsShape2D[] {
  const { element, snapshot, action } = input;
  const { descriptor, profile, masks } = snapshot;
  if (descriptor.format !== 'maverick.physics' || descriptor.version !== 1 ||
      descriptor.dimension !== '2d' || descriptor.units !== 'px') throw Error('Expected portable 2D physics v1');
  if (profile.constraints.length || profile.channels.some(c => c.authority === 'live'))
    throw Error('Live physical simulation is unavailable in sprite contacts');
  const { flipX, flipY, spriteScale = 1, rotation = 0 } = element.Config;
  const scale = (input.renderScale ?? 1) * spriteScale;
  if (rotation !== 0 || spriteScale <= 0 || !(scale > 0 && Number.isFinite(scale)) || !(progress >= 0 && progress <= 1))
    throw RangeError('Unsupported sprite transform or sample fraction');
  let frame = 0;
  if (action) {
    const start = action.previousFrame ?? action.frame;
    if (!action.id || !action.clipId || !Number.isSafeInteger(action.frames) || action.frames < 1 ||
        !(start >= 0 && action.frame >= start && action.frame <= Number.MAX_SAFE_INTEGER))
      throw RangeError('Invalid action or frame range');
    // Reconstruct exact boundaries from step(), even if the inverse multiply
    // lands one ULP below the requested frame. Do not round arbitrary previews.
    const span = action.frame - start;
    const position = progress === 1 ? action.frame : start + span * progress;
    const boundary = Math.round(position);
    frame = span && (boundary - start) / span === progress ? boundary : Math.floor(position);
    if (action.loop) frame %= action.frames;
  }
  const result: PhysicsShape2D[] = [];
  for (const shape of descriptor.shapes) {
    if (!profile.shapes.includes(shape.id)) continue;
    const tracks = descriptor.tracks.filter(t => t.shapeId === shape.id);
    const track = tracks.find(t => t.clipId === action?.clipId);
    let pose: LocalPose = shape;
    if (track) {
      if (!track.enabled.some(r => r.start <= frame && frame < r.end)) continue;
      for (const key of track.keys) {
        if (key.frame > frame) break;
        pose = key;
      }
    } else if (shape.role === 'hitbox' && (!action || tracks.length)) continue;
    const anchor = input.anchors?.get(shape.anchor) ??
      (shape.anchor === 'pivot' || shape.anchor === 'element' ? { x: 0, y: 0 } : undefined);
    const mask = masks.find(m => m.id === shape.id);
    if (!anchor || !mask || pose.rotation !== 0) throw Error('Unsupported binding or rotation for ' + shape.id);
    const geometry = pose.geometry;
    const radius = geometry.kind === 'circle' ? geometry.radius : undefined;
    const size = geometry.kind === 'rectangle' ? geometry.size : undefined;
    const width = size?.[0] ?? 2 * (radius ?? 0);
    const height = size?.[1] ?? 2 * (radius ?? 0);
    const x = anchor.x + pose.offset[0] - (radius ?? 0);
    const y = anchor.y + pose.offset[1] - (radius ?? 0);
    const config: CollisionBoxConfig = {
      xOffset: (flipX ? -x - width : x) * scale, yOffset: (flipY ? -y - height : y) * scale,
      width: width * scale, height: height * scale, radius: radius === undefined ? undefined : radius * scale,
      color: '#0f0', ...input.surfaces?.get(shape.id),
    };
    if (width <= 0 || height <= 0 || ![config.width,config.height,config.xOffset,config.yOffset].every(Number.isFinite))
      throw RangeError('Invalid shape geometry for ' + shape.id);
    result.push({
      instance: input.id, shape: shape.id, role: shape.role, region: shape.region,
      action: shape.role === 'hitbox' ? action?.id : undefined, profile: profile.id,
      asset: JSON.stringify([descriptor.assetId, descriptor.bindingId]),
      layer: mask.group, mask: mask.accepts, box: new CollisionBox(element, config),
    });
  }
  return result;
}

/** Reuse existing frame crops, transforms, and per-region mask overrides without modifying the element. */
export function sampleFramePhysics2D(instance: string, element: GameElement, sheet: FrameSheet,
  frame: SpriteFrame, action?: string): PhysicsShape2D[] {
  const origin = element.getWorldPosition();
  const collisions = element.Config.collisions;
  const roles = { body: 'movement', hurt: 'hurtbox', hit: 'hitbox', trigger: 'trigger', interaction: 'trigger' };
  return frame.regions.filter(r => r.enabled !== false).map(region => {
    const world = frameRegionToWorld(element, sheet, frame, region);
    return {
      instance, shape: region.id, role: roles[region.role], region: region.id, profile: 'frame', asset: sheet.id,
      action: region.role === 'hit' ? action : undefined,
      layer: region.layer ?? collisions?.layer ?? 1, mask: region.mask ?? collisions?.mask ?? 0xffffffff,
      box: new CollisionBox(element, { xOffset: world.x - origin.x, yOffset: world.y - origin.y,
        width: world.width, height: world.height, color: '#0f0' }),
    };
  });
}

export interface PhysicsContact2D {
  tick: number;
  phase: 'enter' | 'stay' | 'exit';
  source: string;
  sourceShape: string;
  action?: string;
  target: string;
  targetShape: string;
  region?: string;
}

function contacts(tick: number, shapes: readonly PhysicsShape2D[]): Map<string, PhysicsContact2D> {
  const next = new Map<string, PhysicsContact2D>();
  const ordered = shapes.map(s => ({ id: JSON.stringify([s.instance,s.shape]), s }))
    .sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  for (let i = 0; i < ordered.length; i++) {
    const a = ordered[i].s;
    if (!a.instance || !a.shape || ordered[i - 1]?.id === ordered[i].id)
      throw Error('Missing or duplicate contact identity');
    for (let j = i + 1; j < ordered.length; j++) {
      const b = ordered[j].s;
      if (a.instance === b.instance || !(a.layer & b.mask) || !(b.layer & a.mask)) continue;
      const [source,target] = b.role === 'hitbox' || (a.role !== 'hitbox' && b.role === 'trigger') ? [b,a] : [a,b];
      if (source.role === 'hitbox' && target.role !== 'hurtbox') continue;
      if (source.role !== 'hitbox' && source.role !== 'trigger') continue;
      if (!boxesOverlap(a.box,b.box)) continue;
      const key = JSON.stringify([source,target].map(s => [s.instance,s.asset,s.profile,s.shape,s.action]));
      next.set(key, { tick, phase: 'enter', source: source.instance, sourceShape: source.shape,
        action: source.action, target: target.instance, targetShape: target.shape, region: target.region });
    }
  }
  return next;
}

/** One collector per world. Explicit fixed ticks only. No collision response or damage policy. */
export class PhysicsContacts2D {
  private previous = new Map<string, PhysicsContact2D>();
  private lastTick = -1;

  /** Sample every crossed clip frame and optional uniform motion substeps. Progress is in [0,1]. */
  step(tick: number, sample: (progress: number) => readonly PhysicsShape2D[],
    actions: readonly PhysicsAction2D[] = [], substeps = 1): PhysicsContact2D[] {
    if (!Number.isSafeInteger(tick) || tick <= this.lastTick || !Number.isInteger(substeps) ||
        substeps < 1 || substeps > 256) throw RangeError('Invalid physics tick or substeps');
    const times = new Set<number>();
    for (let i = 1; i <= substeps; i++) times.add(i / substeps);
    for (const action of actions) {
      const from = action.previousFrame ?? action.frame;
      if (!(from >= 0 && action.frame >= from && action.frame <= Number.MAX_SAFE_INTEGER) ||
          action.frame - from > 256) throw RangeError('Invalid physics frame span');
      if (from < action.frame) times.add(0);
      for (let f = Math.floor(from) + 1; f <= action.frame; f++) {
        times.add((f - from) / (action.frame - from));
        if (times.size > 257) throw RangeError('Too many contact samples in a tick');
      }
    }
    const events: PhysicsContact2D[] = [];
    const entered = new Set<string>();
    let previous = this.previous;
    for (const progress of Array.from(times).sort((a,b) => a-b)) {
      const next = contacts(tick, sample(progress));
      for (const [key,event] of Array.from(previous)) {
        if (!next.has(key)) events.push({ ...event, tick, phase: 'exit' });
      }
      for (const [key,event] of Array.from(next)) {
        if (!previous.has(key)) {
          entered.add(key);
          events.push({ ...event });
        } else if (progress === 1 && !entered.has(key))
          events.push({ ...event, phase: 'stay' });
      }
      previous = next;
    }
    this.previous = previous;
    this.lastTick = tick;
    return events;
  }
}
