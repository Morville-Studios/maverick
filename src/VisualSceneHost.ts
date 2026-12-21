import type { Game } from './Game';
import type { Scene } from './Scene';
import type { VisualBehaviorHost } from './VisualBehavior';
import { frameRegionToWorld, frameRegionsOverlap, type FrameRegion, type FrameSheet } from './FrameAnimation';
import type { SaveManager } from './PersistenceAndAssets';
import type { AnimationClip } from './SpriteAnimation';
import { ManagedVisualElement } from './ManagedVisualElement';

/** Binds built-in visual rules to one scene and the existing fixed-step game input. */
export function createVisualSceneHost(
  game: Game,
  scene: Scene,
  playSound?: (id: string) => void,
  frameSheets: readonly FrameSheet[] = [],
  saves?: SaveManager,
  ownerObject?: string,
  clips: readonly AnimationClip[] = []
): VisualBehaviorHost {
  const resolve = (name: string) => name === 'self' && ownerObject ? ownerObject : name;
  const sheets = new Map(frameSheets.map(sheet => [sheet.id, sheet]));
  const animations = new Map(clips.map(clip => [clip.id, clip]));
  const worldRegions = (name: string) => {
    const element = scene.Elements.get(resolve(name));
    const sprite = element.Config.sprite;
    if (!sprite) return [];
    const separator = sprite.indexOf('/');
    const sheet = sheets.get(sprite.slice(0, separator));
    const frame = sheet?.frames.find(candidate => candidate.id === sprite.slice(separator + 1));
    if (!sheet || !frame) throw new Error(`Visual contact ${name}: unknown managed frame ${sprite}`);
    return frame.regions.map(region => frameRegionToWorld(element, sheet, frame, region));
  };
  return {
    input: game.Input,
    moveObject(name, dx, dy) {
      const element = scene.Elements.get(resolve(name));
      const pos = element.Config.pos ?? { x: 0, y: 0 };
      element.Config.pos = { x: pos.x + dx, y: pos.y + dy };
    },
    moveGridObject(name, dc, dr) { return scene.tryMoveGridObject(resolve(name), dc, dr); },
    interactGrid(actor, target) { return scene.canInteractGrid(resolve(actor), resolve(target)); },
    switchScene(id) { if (game.Loading) game.Scenes.loadTo(id, game); else game.Scenes.switchTo(id, game); },
    playSound: playSound ?? (id => { void game.Sounds.play(id).catch(error => game.Logger.warn(`Visual sound ${id}: ${String(error)}`)); }),
    setSprite(name, frame) {
      const element = scene.Elements.get(resolve(name));
      if (element instanceof ManagedVisualElement) element.setManagedFrame(frame);
      else element.Config.sprite = frame;
    },
    playAnimation(name, clipId, restart, direction) {
      const element = scene.Elements.get(resolve(name));
      const clip = animations.get(clipId);
      const sheet = clip && sheets.get(clip.frames[0]?.split('/')[0]);
      if (!(element instanceof ManagedVisualElement) || !clip || !sheet) throw new Error(`Visual animation ${name}: unavailable managed clip ${clipId}`);
      element.onAnimationEvent = id => scene.emitVisualSignal(id, element.Config.name);
      element.playManagedAnimation(sheet, clip, restart, direction);
    },
    setVelocity(name, axis, value) { scene.setVisualVelocity(resolve(name), axis === 'x' ? value : undefined, axis === 'y' ? value : undefined); },
    jumpObject(name, speed) { return scene.jumpVisualObject(resolve(name), speed); },
    setTimelineProperty(name, property, value) {
      const resolved = resolve(name);
      if (!scene.Elements.has(resolved)) return; // The target may have been removed during a running scene.
      const config = scene.Elements.get(resolved).Config;
      if (property === 'x' || property === 'y') {
        config.pos ??= { x: 0, y: 0 };
        config.pos[property] = value;
      } else if (property === 'scale') {
        config.size ??= { width: 10, height: 10, scale: 1 };
        config.size.scale = value;
      } else config[property] = value;
    },
    contact(left, right, leftRole: FrameRegion['role'], rightRole: FrameRegion['role']) {
      const a = scene.Elements.get(resolve(left)), b = scene.Elements.get(resolve(right));
      return frameRegionsOverlap(worldRegions(left), worldRegions(right), leftRole, rightRole,
        a.Config.collisions?.layer ?? 1, a.Config.collisions?.mask ?? 0xffffffff,
        b.Config.collisions?.layer ?? 1, b.Config.collisions?.mask ?? 0xffffffff);
    },
    saveState: saves ? (slot, snapshot) => { saves.save(`${scene.Id}/${ownerObject ? `${encodeURIComponent(ownerObject)}/` : ''}${snapshot.programId}/${slot}`, snapshot); } : undefined,
    loadState: saves ? (slot, programId) => saves.load<import('./VisualBehavior').VisualBehaviorSnapshot>(`${scene.Id}/${ownerObject ? `${encodeURIComponent(ownerObject)}/` : ''}${programId}/${slot}`)?.data ?? null : undefined,
  };
}
