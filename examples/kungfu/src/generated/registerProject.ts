// Generated from maverick.project.json. Do not edit.
import { Scene, SceneSerializer, PrefabRegistry } from '@morvillestudios/maverick';
import type { Game, ElementFactory } from '@morvillestudios/maverick';
import type { FrameSheet, AnimationClip } from '@morvillestudios/maverick';
import type { ManagedUILayoutData } from '@morvillestudios/maverick';
import { TitleScene as Scene0 } from "../content/scenes/TitleScene";
import { FightScene as Scene1 } from "../content/scenes/FightScene";
import { GameOverScene as Scene2 } from "../content/scenes/GameOverScene";
import sceneData3 from "../content/scenes/managed-arena-preview.scene.json";
import { createManagedOpponent as Object2 } from "../content/objects/ManagedOpponent";
import sheetData0 from "../content/spritesheets/title-managed.frames.json";
import sheetData1 from "../content/spritesheets/lee-managed.frames.json";
import sheetData2 from "../content/spritesheets/wang-managed.frames.json";
import sheetData3 from "../content/spritesheets/tao-managed.frames.json";
import sheetData4 from "../content/spritesheets/chen-managed.frames.json";
import sheetData5 from "../content/spritesheets/lang-managed.frames.json";
import sheetData6 from "../content/spritesheets/mu-managed.frames.json";
import clipData0 from "../content/animations/lee-managed-idle.json";
import clipData1 from "../content/animations/lee-managed-attack.json";
import clipData2 from "../content/animations/wang-managed-idle.json";
import clipData3 from "../content/animations/wang-managed-attack.json";
import clipData4 from "../content/animations/tao-managed-idle.json";
import clipData5 from "../content/animations/tao-managed-attack.json";
import clipData6 from "../content/animations/chen-managed-idle.json";
import clipData7 from "../content/animations/chen-managed-attack.json";
import clipData8 from "../content/animations/lang-managed-idle.json";
import clipData9 from "../content/animations/lang-managed-attack.json";
import clipData10 from "../content/animations/mu-managed-idle.json";
import clipData11 from "../content/animations/mu-managed-attack.json";
import soundData0 from "../content/audio/managed-attack.sound.json";
import soundUrl0 from "../content/audio/managed-attack.wav?url";
import uiData0 from "../content/ui/managed-pause.ui.json";
import uiData1 from "../content/ui/managed-title.ui.json";

const ownedScenes = new WeakSet<Scene>();

export function getStartupSceneId(): string { return "title"; }

const ownedMedia = new WeakMap<Game, { sources: Map<string, object>; sprites: Map<string, object> }>();

export function getManagedSheet(id: string): FrameSheet {
  switch (id) {
    case "title-managed": return sheetData0 as unknown as FrameSheet;
    case "lee-managed": return sheetData1 as unknown as FrameSheet;
    case "wang-managed": return sheetData2 as unknown as FrameSheet;
    case "tao-managed": return sheetData3 as unknown as FrameSheet;
    case "chen-managed": return sheetData4 as unknown as FrameSheet;
    case "lang-managed": return sheetData5 as unknown as FrameSheet;
    case "mu-managed": return sheetData6 as unknown as FrameSheet;
    default: throw new Error(`Unknown managed sheet: ${id}`);
  }
}

export function getManagedClip(id: string): AnimationClip {
  switch (id) {
    case "lee-managed-idle": { const data = clipData0 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "lee-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "lee-managed-attack": { const data = clipData1 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "lee-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "wang-managed-idle": { const data = clipData2 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "wang-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "wang-managed-attack": { const data = clipData3 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "wang-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "tao-managed-idle": { const data = clipData4 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "tao-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "tao-managed-attack": { const data = clipData5 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "tao-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "chen-managed-idle": { const data = clipData6 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "chen-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "chen-managed-attack": { const data = clipData7 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "chen-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "lang-managed-idle": { const data = clipData8 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "lang-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "lang-managed-attack": { const data = clipData9 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "lang-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "mu-managed-idle": { const data = clipData10 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "mu-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "mu-managed-attack": { const data = clipData11 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "mu-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    default: throw new Error(`Unknown managed clip: ${id}`);
  }
}

export function getManagedUILayout(id: string): ManagedUILayoutData {
  switch (id) {
    case "managed-pause": return uiData0 as unknown as ManagedUILayoutData;
    case "managed-title": return uiData1 as unknown as ManagedUILayoutData;
    default: throw new Error(`Unknown managed UI layout: ${id}`);
  }
}

const ownedSounds = new WeakMap<Game, Map<string, object>>();

export type ManagedSoundCue = { id: string; role: 'sfx' | 'music'; volume: number; loop: boolean; bus?: string; crossfadeSeconds?: number; spatial?: { source: { x: number; y: number }; maxDistance: number; panRange?: number } };

export function getManagedSound(id: string): ManagedSoundCue {
  switch (id) {
    case "managed-attack": return soundData0 as ManagedSoundCue;
    default: throw new Error(`Unknown managed sound: ${id}`);
  }
}

export function getLoadingPlan(game: Game) {
  return {
    settings: {},
    logo: undefined,
    shared: ["spritesheet:lee","spritesheet:wang","spritesheet:tao","spritesheet:chen","spritesheet:lang","spritesheet:mu","spritesheet:bonus-objects","spritesheet:title","spritesheet:arena1","spritesheet:arena2","spritesheet:bonus","sound:bgm-fight","sound:bgm-title","sound:sfx-attack","sound:sfx-bonus","sound:sfx-bonus-hit","sound:sfx-hit","sound:sfx-hurt","sound:sfx-jump","sound:sfx-ko","sound:sfx-pause","sound:sfx-win","spritesheet:title-managed","spritesheet:lee-managed","sound:managed-attack","spritesheet:wang-managed","spritesheet:tao-managed","spritesheet:chen-managed","spritesheet:lang-managed","spritesheet:mu-managed"] as string[],
    scenes: {} as Record<string, {required?:string[];optional?:string[]}>,
    media: new Map<string, {url:string; font?:()=>Promise<void>; frames?:()=>void}>([
      ["spritesheet:lee", { url:new URL("../content/spritesheets/lee.png", import.meta.url).href }],
      ["spritesheet:wang", { url:new URL("../content/spritesheets/wang.png", import.meta.url).href }],
      ["spritesheet:tao", { url:new URL("../content/spritesheets/tao.png", import.meta.url).href }],
      ["spritesheet:chen", { url:new URL("../content/spritesheets/chen.png", import.meta.url).href }],
      ["spritesheet:lang", { url:new URL("../content/spritesheets/lang.png", import.meta.url).href }],
      ["spritesheet:mu", { url:new URL("../content/spritesheets/mu.png", import.meta.url).href }],
      ["spritesheet:bonus-objects", { url:new URL("../content/spritesheets/bonus_objects.png", import.meta.url).href }],
      ["spritesheet:title", { url:new URL("../content/spritesheets/title.png", import.meta.url).href }],
      ["spritesheet:arena1", { url:new URL("../content/spritesheets/arena1.png", import.meta.url).href }],
      ["spritesheet:arena2", { url:new URL("../content/spritesheets/arena2.png", import.meta.url).href }],
      ["spritesheet:bonus", { url:new URL("../content/spritesheets/bonus.png", import.meta.url).href }],
      ["sound:bgm-fight", { url:new URL("../content/audio/bgm-fight.wav", import.meta.url).href }],
      ["sound:bgm-title", { url:new URL("../content/audio/bgm-title.wav", import.meta.url).href }],
      ["sound:sfx-attack", { url:new URL("../content/audio/sfx-attack.wav", import.meta.url).href }],
      ["sound:sfx-bonus", { url:new URL("../content/audio/sfx-bonus.wav", import.meta.url).href }],
      ["sound:sfx-bonus-hit", { url:new URL("../content/audio/sfx-bonus-hit.wav", import.meta.url).href }],
      ["sound:sfx-hit", { url:new URL("../content/audio/sfx-hit.wav", import.meta.url).href }],
      ["sound:sfx-hurt", { url:new URL("../content/audio/sfx-hurt.wav", import.meta.url).href }],
      ["sound:sfx-jump", { url:new URL("../content/audio/sfx-jump.wav", import.meta.url).href }],
      ["sound:sfx-ko", { url:new URL("../content/audio/sfx-ko.wav", import.meta.url).href }],
      ["sound:sfx-pause", { url:new URL("../content/audio/sfx-pause.wav", import.meta.url).href }],
      ["sound:sfx-win", { url:new URL("../content/audio/sfx-win.wav", import.meta.url).href }],
      ["spritesheet:title-managed", { url:new URL("../content/spritesheets/title-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("title-managed"); for (const frame of sheet.frames) { const name = "title-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "title-managed", { source:"title-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:lee-managed", { url:new URL("../content/spritesheets/lee-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("lee-managed"); for (const frame of sheet.frames) { const name = "lee-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "lee-managed", { source:"lee-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["sound:managed-attack", { url:soundUrl0 }],
      ["spritesheet:wang-managed", { url:new URL("../content/spritesheets/wang-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("wang-managed"); for (const frame of sheet.frames) { const name = "wang-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "wang-managed", { source:"wang-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:tao-managed", { url:new URL("../content/spritesheets/tao-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("tao-managed"); for (const frame of sheet.frames) { const name = "tao-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "tao-managed", { source:"tao-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:chen-managed", { url:new URL("../content/spritesheets/chen-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("chen-managed"); for (const frame of sheet.frames) { const name = "chen-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "chen-managed", { source:"chen-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:lang-managed", { url:new URL("../content/spritesheets/lang-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("lang-managed"); for (const frame of sheet.frames) { const name = "lang-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "lang-managed", { source:"lang-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:mu-managed", { url:new URL("../content/spritesheets/mu-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("mu-managed"); for (const frame of sheet.frames) { const name = "mu-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "mu-managed", { source:"mu-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
    ])
  };
}

export function registerProject(game: Game): void {
  const prefabs = new PrefabRegistry();
  const factory2: ElementFactory = Object2;
  prefabs.register("managed-opponent", factory2);
  const toAdd: Scene[] = [];
  if (game.Scenes.has("title")) {
    if (!ownedScenes.has(game.Scenes.get("title"))) throw new Error("Conflicting scene registration: title");
  } else {
    const scene = new Scene0(game.Logger);
    if (scene.Id !== "title") throw new Error("Scene ID mismatch for title: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("fight")) {
    if (!ownedScenes.has(game.Scenes.get("fight"))) throw new Error("Conflicting scene registration: fight");
  } else {
    const scene = new Scene1(game.Logger);
    if (scene.Id !== "fight") throw new Error("Scene ID mismatch for fight: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("gameover")) {
    if (!ownedScenes.has(game.Scenes.get("gameover"))) throw new Error("Conflicting scene registration: gameover");
  } else {
    const scene = new Scene2(game.Logger);
    if (scene.Id !== "gameover") throw new Error("Scene ID mismatch for gameover: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("managed-arena-preview")) {
    if (!ownedScenes.has(game.Scenes.get("managed-arena-preview"))) throw new Error("Conflicting scene registration: managed-arena-preview");
  } else {
    const scene = new Scene(game.Logger, { id: "managed-arena-preview" });
    if (scene.Id !== "managed-arena-preview") throw new Error("Scene ID mismatch for managed-arena-preview: " + scene.Id);
    SceneSerializer.populate(scene, sceneData3, prefabs);
    toAdd.push(scene);
  }
  const priorMedia = ownedMedia.get(game) ?? { sources: new Map<string, object>(), sprites: new Map<string, object>() };
  if (game.Sprites.hasSource("title-managed") && priorMedia.sources.get("title-managed") !== game.Sprites.sources["title-managed"]) throw new Error("Conflicting sprite source: title-managed");
  for (const frame of sheetData0.frames) {
    const id = "title-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("lee-managed") && priorMedia.sources.get("lee-managed") !== game.Sprites.sources["lee-managed"]) throw new Error("Conflicting sprite source: lee-managed");
  for (const frame of sheetData1.frames) {
    const id = "lee-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("wang-managed") && priorMedia.sources.get("wang-managed") !== game.Sprites.sources["wang-managed"]) throw new Error("Conflicting sprite source: wang-managed");
  for (const frame of sheetData2.frames) {
    const id = "wang-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("tao-managed") && priorMedia.sources.get("tao-managed") !== game.Sprites.sources["tao-managed"]) throw new Error("Conflicting sprite source: tao-managed");
  for (const frame of sheetData3.frames) {
    const id = "tao-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("chen-managed") && priorMedia.sources.get("chen-managed") !== game.Sprites.sources["chen-managed"]) throw new Error("Conflicting sprite source: chen-managed");
  for (const frame of sheetData4.frames) {
    const id = "chen-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("lang-managed") && priorMedia.sources.get("lang-managed") !== game.Sprites.sources["lang-managed"]) throw new Error("Conflicting sprite source: lang-managed");
  for (const frame of sheetData5.frames) {
    const id = "lang-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("mu-managed") && priorMedia.sources.get("mu-managed") !== game.Sprites.sources["mu-managed"]) throw new Error("Conflicting sprite source: mu-managed");
  for (const frame of sheetData6.frames) {
    const id = "mu-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  const addedSources: string[] = [];
  const addedSprites: string[] = [];
  const priorSounds = ownedSounds.get(game) ?? new Map<string, object>();
  if (game.Sounds.getSourceRegistration("managed-attack") && priorSounds.get("managed-attack") !== game.Sounds.getSourceRegistration("managed-attack")) throw new Error("Conflicting sound source: managed-attack");
  const addedSounds: string[] = [];
  const added: Scene[] = [];
  try {
    if (!(game as {managedLaunch?: boolean}).managedLaunch) {
    if (!game.Sounds.getSourceRegistration("managed-attack")) {
      game.Sounds.addSource("managed-attack", soundUrl0);
      addedSounds.push("managed-attack");
    }
    }
    if (!(game as {managedLaunch?: boolean}).managedLaunch) {
    if (!game.Sprites.hasSource("title-managed")) {
      game.Sprites.addSource("title-managed", new URL("../content/spritesheets/title-managed.png", import.meta.url).href);
      addedSources.push("title-managed");
    }
    for (const frame of sheetData0.frames) {
      const id = "title-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "title-managed", { source: "title-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData0.renderScale, y: -frame.pivot.y * sheetData0.renderScale }, scale: sheetData0.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("lee-managed")) {
      game.Sprites.addSource("lee-managed", new URL("../content/spritesheets/lee-managed.png", import.meta.url).href);
      addedSources.push("lee-managed");
    }
    for (const frame of sheetData1.frames) {
      const id = "lee-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "lee-managed", { source: "lee-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData1.renderScale, y: -frame.pivot.y * sheetData1.renderScale }, scale: sheetData1.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("wang-managed")) {
      game.Sprites.addSource("wang-managed", new URL("../content/spritesheets/wang-managed.png", import.meta.url).href);
      addedSources.push("wang-managed");
    }
    for (const frame of sheetData2.frames) {
      const id = "wang-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "wang-managed", { source: "wang-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData2.renderScale, y: -frame.pivot.y * sheetData2.renderScale }, scale: sheetData2.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("tao-managed")) {
      game.Sprites.addSource("tao-managed", new URL("../content/spritesheets/tao-managed.png", import.meta.url).href);
      addedSources.push("tao-managed");
    }
    for (const frame of sheetData3.frames) {
      const id = "tao-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "tao-managed", { source: "tao-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData3.renderScale, y: -frame.pivot.y * sheetData3.renderScale }, scale: sheetData3.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("chen-managed")) {
      game.Sprites.addSource("chen-managed", new URL("../content/spritesheets/chen-managed.png", import.meta.url).href);
      addedSources.push("chen-managed");
    }
    for (const frame of sheetData4.frames) {
      const id = "chen-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "chen-managed", { source: "chen-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData4.renderScale, y: -frame.pivot.y * sheetData4.renderScale }, scale: sheetData4.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("lang-managed")) {
      game.Sprites.addSource("lang-managed", new URL("../content/spritesheets/lang-managed.png", import.meta.url).href);
      addedSources.push("lang-managed");
    }
    for (const frame of sheetData5.frames) {
      const id = "lang-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "lang-managed", { source: "lang-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData5.renderScale, y: -frame.pivot.y * sheetData5.renderScale }, scale: sheetData5.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("mu-managed")) {
      game.Sprites.addSource("mu-managed", new URL("../content/spritesheets/mu-managed.png", import.meta.url).href);
      addedSources.push("mu-managed");
    }
    for (const frame of sheetData6.frames) {
      const id = "mu-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "mu-managed", { source: "mu-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData6.renderScale, y: -frame.pivot.y * sheetData6.renderScale }, scale: sheetData6.renderScale });
        addedSprites.push(id);
      }
    }
    }
    for (const scene of toAdd) {
      game.Scenes.add(scene);
      added.push(scene);
    }
  } catch (error) {
    for (const scene of added.reverse()) game.Scenes.remove(scene.Id);
    for (const id of addedSprites.reverse()) game.Sprites.removeSprite(id);
    for (const id of addedSources.reverse()) game.Sprites.unload(id);
    for (const id of addedSounds.reverse()) game.Sounds.unload(id);
    throw error;
  }
  for (const scene of added) ownedScenes.add(scene);
  priorMedia.sources.set("title-managed", game.Sprites.sources["title-managed"]);
  for (const frame of sheetData0.frames) {
    const id = "title-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("lee-managed", game.Sprites.sources["lee-managed"]);
  for (const frame of sheetData1.frames) {
    const id = "lee-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("wang-managed", game.Sprites.sources["wang-managed"]);
  for (const frame of sheetData2.frames) {
    const id = "wang-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("tao-managed", game.Sprites.sources["tao-managed"]);
  for (const frame of sheetData3.frames) {
    const id = "tao-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("chen-managed", game.Sprites.sources["chen-managed"]);
  for (const frame of sheetData4.frames) {
    const id = "chen-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("lang-managed", game.Sprites.sources["lang-managed"]);
  for (const frame of sheetData5.frames) {
    const id = "lang-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("mu-managed", game.Sprites.sources["mu-managed"]);
  for (const frame of sheetData6.frames) {
    const id = "mu-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  ownedMedia.set(game, priorMedia);
  priorSounds.set("managed-attack", game.Sounds.getSourceRegistration("managed-attack")!);
  ownedSounds.set(game, priorSounds);
}
