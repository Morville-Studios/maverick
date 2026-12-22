// Generated from maverick.project.json. Do not edit.
import { Scene, SceneSerializer, PrefabRegistry } from '@morvillestudios/maverick';
import type { Game, ElementFactory } from '@morvillestudios/maverick';
import type { FrameSheet, AnimationClip } from '@morvillestudios/maverick';
import type { ManagedUILayoutData } from '@morvillestudios/maverick';
import { TitleScene as Scene0 } from "../content/scenes/TitleScene.js";
import { StageSelectScene as Scene1 } from "../content/scenes/StageSelectScene.js";
import { Stage1LionScene as Scene2 } from "../content/scenes/Stage1LionScene.js";
import sceneData2 from "../content/scenes/stage1.scene.json";
import { Stage2TightropeScene as Scene3 } from "../content/scenes/Stage2TightropeScene.js";
import sceneData3 from "../content/scenes/stage2.scene.json";
import { Stage3BallScene as Scene4 } from "../content/scenes/Stage3BallScene.js";
import sceneData4 from "../content/scenes/stage3.scene.json";
import { Stage4HorseScene as Scene5 } from "../content/scenes/Stage4HorseScene.js";
import sceneData5 from "../content/scenes/stage4.scene.json";
import { Stage5TrapezeScene as Scene6 } from "../content/scenes/Stage5TrapezeScene.js";
import sceneData6 from "../content/scenes/stage5.scene.json";
import { GameOverScene as Scene7 } from "../content/scenes/GameOverScene.js";
import sceneData8 from "../content/scenes/managed-stage-preview.scene.json";
import { createManagedStageHazard as Object1 } from "../content/objects/ManagedStageHazard";
import sheetData0 from "../content/spritesheets/logo-managed.frames.json";
import sheetData1 from "../content/spritesheets/performer-managed.frames.json";
import sheetData2 from "../content/spritesheets/crowd-managed.frames.json";
import sheetData3 from "../content/spritesheets/walker-managed.frames.json";
import sheetData4 from "../content/spritesheets/ball-managed.frames.json";
import sheetData5 from "../content/spritesheets/horse-managed.frames.json";
import sheetData6 from "../content/spritesheets/monkey-managed.frames.json";
import sheetData7 from "../content/spritesheets/trapeze-managed.frames.json";
import clipData0 from "../content/animations/performer-managed-idle.json";
import clipData1 from "../content/animations/performer-managed-attack.json";
import clipData2 from "../content/animations/crowd-managed-cycle.json";
import clipData3 from "../content/animations/walker-managed-cycle.json";
import clipData4 from "../content/animations/ball-managed-cycle.json";
import clipData5 from "../content/animations/horse-managed-cycle.json";
import clipData6 from "../content/animations/monkey-managed-cycle.json";
import clipData7 from "../content/animations/trapeze-managed-cycle.json";
import soundData0 from "../content/audio/managed-stage-clear.sound.json";
import soundUrl0 from "../content/audio/managed-stage-clear.wav?url";
import uiData0 from "../content/ui/managed-stage-select.ui.json";
import uiData1 from "../content/ui/managed-title.ui.json";
import uiData2 from "../content/ui/managed-results.ui.json";

const ownedScenes = new WeakSet<Scene>();

export function getStartupSceneId(): string { return "title"; }

const ownedMedia = new WeakMap<Game, { sources: Map<string, object>; sprites: Map<string, object> }>();

export function getManagedSheet(id: string): FrameSheet {
  switch (id) {
    case "logo-managed": return sheetData0 as unknown as FrameSheet;
    case "performer-managed": return sheetData1 as unknown as FrameSheet;
    case "crowd-managed": return sheetData2 as unknown as FrameSheet;
    case "walker-managed": return sheetData3 as unknown as FrameSheet;
    case "ball-managed": return sheetData4 as unknown as FrameSheet;
    case "horse-managed": return sheetData5 as unknown as FrameSheet;
    case "monkey-managed": return sheetData6 as unknown as FrameSheet;
    case "trapeze-managed": return sheetData7 as unknown as FrameSheet;
    default: throw new Error(`Unknown managed sheet: ${id}`);
  }
}

export function getManagedClip(id: string): AnimationClip {
  switch (id) {
    case "performer-managed-idle": { const data = clipData0 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "performer-managed-idle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "performer-managed-attack": { const data = clipData1 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "performer-managed-attack", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "crowd-managed-cycle": { const data = clipData2 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "crowd-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "walker-managed-cycle": { const data = clipData3 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "walker-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "ball-managed-cycle": { const data = clipData4 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "ball-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "horse-managed-cycle": { const data = clipData5 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "horse-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "monkey-managed-cycle": { const data = clipData6 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "monkey-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    case "trapeze-managed-cycle": { const data = clipData7 as unknown as { sheet: string; frames: string[]; fps: number; loop?: boolean; directions?: Record<string, string[]>; events?: { id: string; startFrame: number; endFrame: number }[] }; return { id: "trapeze-managed-cycle", frames: data.frames.map(frame => data.sheet + '/' + frame), fps: data.fps, loop: data.loop ?? true, directions: data.directions ? Object.fromEntries(Object.entries(data.directions).map(([direction, frames]) => [direction, frames.map(frame => data.sheet + '/' + frame)])) : undefined, events: data.events }; }
    default: throw new Error(`Unknown managed clip: ${id}`);
  }
}

export function getManagedUILayout(id: string): ManagedUILayoutData {
  switch (id) {
    case "managed-stage-select": return uiData0 as unknown as ManagedUILayoutData;
    case "managed-title": return uiData1 as unknown as ManagedUILayoutData;
    case "managed-results": return uiData2 as unknown as ManagedUILayoutData;
    default: throw new Error(`Unknown managed UI layout: ${id}`);
  }
}

const ownedSounds = new WeakMap<Game, Map<string, object>>();

export type ManagedSoundCue = { id: string; role: 'sfx' | 'music'; volume: number; loop: boolean; bus?: string; crossfadeSeconds?: number; spatial?: { source: { x: number; y: number }; maxDistance: number; panRange?: number } };

export function getManagedSound(id: string): ManagedSoundCue {
  switch (id) {
    case "managed-stage-clear": return soundData0 as ManagedSoundCue;
    default: throw new Error(`Unknown managed sound: ${id}`);
  }
}

export function getLoadingPlan(game: Game) {
  return {
    settings: {},
    logo: undefined,
    shared: ["spritesheet:bag","spritesheet:ball","spritesheet:crowd","spritesheet:hoop","spritesheet:hoop-small","spritesheet:horse","spritesheet:horse-only","spritesheet:lion-only","spritesheet:logo","spritesheet:monkey","spritesheet:monkey-pink","spritesheet:obstacles","spritesheet:pedestal","spritesheet:performer","spritesheet:spring","spritesheet:trapeze","spritesheet:walker","spritesheet:wave","sound:bgm","sound:bgm-stage2","sound:bgm-stage5","sound:clear","sound:gameover","sound:hurt","sound:jump","sound:score","spritesheet:logo-managed","spritesheet:performer-managed","sound:managed-stage-clear","spritesheet:crowd-managed","spritesheet:walker-managed","spritesheet:ball-managed","spritesheet:horse-managed","spritesheet:monkey-managed","spritesheet:trapeze-managed"] as string[],
    scenes: {} as Record<string, {required?:string[];optional?:string[]}>,
    media: new Map<string, {url:string; font?:()=>Promise<void>; frames?:()=>void}>([
      ["spritesheet:bag", { url:new URL("../content/spritesheets/bag.png", import.meta.url).href }],
      ["spritesheet:ball", { url:new URL("../content/spritesheets/ball.png", import.meta.url).href }],
      ["spritesheet:crowd", { url:new URL("../content/spritesheets/crowd.png", import.meta.url).href }],
      ["spritesheet:hoop", { url:new URL("../content/spritesheets/hoop.png", import.meta.url).href }],
      ["spritesheet:hoop-small", { url:new URL("../content/spritesheets/hoop_small.png", import.meta.url).href }],
      ["spritesheet:horse", { url:new URL("../content/spritesheets/horse.png", import.meta.url).href }],
      ["spritesheet:horse-only", { url:new URL("../content/spritesheets/horse_only.png", import.meta.url).href }],
      ["spritesheet:lion-only", { url:new URL("../content/spritesheets/lion_only.png", import.meta.url).href }],
      ["spritesheet:logo", { url:new URL("../content/spritesheets/logo.png", import.meta.url).href }],
      ["spritesheet:monkey", { url:new URL("../content/spritesheets/monkey.png", import.meta.url).href }],
      ["spritesheet:monkey-pink", { url:new URL("../content/spritesheets/monkey_pink.png", import.meta.url).href }],
      ["spritesheet:obstacles", { url:new URL("../content/spritesheets/obstacles.png", import.meta.url).href }],
      ["spritesheet:pedestal", { url:new URL("../content/spritesheets/pedestal.png", import.meta.url).href }],
      ["spritesheet:performer", { url:new URL("../content/spritesheets/performer.png", import.meta.url).href }],
      ["spritesheet:spring", { url:new URL("../content/spritesheets/spring.png", import.meta.url).href }],
      ["spritesheet:trapeze", { url:new URL("../content/spritesheets/trapeze.png", import.meta.url).href }],
      ["spritesheet:walker", { url:new URL("../content/spritesheets/walker.png", import.meta.url).href }],
      ["spritesheet:wave", { url:new URL("../content/spritesheets/wave.png", import.meta.url).href }],
      ["sound:bgm", { url:new URL("../content/audio/bgm.wav", import.meta.url).href }],
      ["sound:bgm-stage2", { url:new URL("../content/audio/bgm_stage2.wav", import.meta.url).href }],
      ["sound:bgm-stage5", { url:new URL("../content/audio/bgm_stage5.wav", import.meta.url).href }],
      ["sound:clear", { url:new URL("../content/audio/clear.wav", import.meta.url).href }],
      ["sound:gameover", { url:new URL("../content/audio/gameover.wav", import.meta.url).href }],
      ["sound:hurt", { url:new URL("../content/audio/hurt.wav", import.meta.url).href }],
      ["sound:jump", { url:new URL("../content/audio/jump.wav", import.meta.url).href }],
      ["sound:score", { url:new URL("../content/audio/score.wav", import.meta.url).href }],
      ["spritesheet:logo-managed", { url:new URL("../content/spritesheets/logo-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("logo-managed"); for (const frame of sheet.frames) { const name = "logo-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "logo-managed", { source:"logo-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:performer-managed", { url:new URL("../content/spritesheets/performer-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("performer-managed"); for (const frame of sheet.frames) { const name = "performer-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "performer-managed", { source:"performer-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["sound:managed-stage-clear", { url:soundUrl0 }],
      ["spritesheet:crowd-managed", { url:new URL("../content/spritesheets/crowd-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("crowd-managed"); for (const frame of sheet.frames) { const name = "crowd-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "crowd-managed", { source:"crowd-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:walker-managed", { url:new URL("../content/spritesheets/walker-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("walker-managed"); for (const frame of sheet.frames) { const name = "walker-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "walker-managed", { source:"walker-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:ball-managed", { url:new URL("../content/spritesheets/ball-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("ball-managed"); for (const frame of sheet.frames) { const name = "ball-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "ball-managed", { source:"ball-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:horse-managed", { url:new URL("../content/spritesheets/horse-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("horse-managed"); for (const frame of sheet.frames) { const name = "horse-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "horse-managed", { source:"horse-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:monkey-managed", { url:new URL("../content/spritesheets/monkey-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("monkey-managed"); for (const frame of sheet.frames) { const name = "monkey-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "monkey-managed", { source:"monkey-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
      ["spritesheet:trapeze-managed", { url:new URL("../content/spritesheets/trapeze-managed.png", import.meta.url).href, frames: () => { const sheet = getManagedSheet("trapeze-managed"); for (const frame of sheet.frames) { const name = "trapeze-managed" + "/" + frame.id; if (!game.Sprites.hasSprite(name)) game.Sprites.addSprite(name, "trapeze-managed", { source:"trapeze-managed", spriteCoordinates:frame.rect, renderOffset:{x:-frame.pivot.x*sheet.renderScale,y:-frame.pivot.y*sheet.renderScale}, scale:sheet.renderScale }); } } }],
    ])
  };
}

export function registerProject(game: Game): void {
  const prefabs = new PrefabRegistry();
  const factory1: ElementFactory = Object1;
  prefabs.register("managed-stage-hazard", factory1);
  const toAdd: Scene[] = [];
  if (game.Scenes.has("title")) {
    if (!ownedScenes.has(game.Scenes.get("title"))) throw new Error("Conflicting scene registration: title");
  } else {
    const scene = new Scene0(game.Logger);
    if (scene.Id !== "title") throw new Error("Scene ID mismatch for title: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage-select")) {
    if (!ownedScenes.has(game.Scenes.get("stage-select"))) throw new Error("Conflicting scene registration: stage-select");
  } else {
    const scene = new Scene1(game.Logger);
    if (scene.Id !== "stage-select") throw new Error("Scene ID mismatch for stage-select: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage1")) {
    if (!ownedScenes.has(game.Scenes.get("stage1"))) throw new Error("Conflicting scene registration: stage1");
  } else {
    const scene = new Scene2(game.Logger);
    if (scene.Id !== "stage1") throw new Error("Scene ID mismatch for stage1: " + scene.Id);
    SceneSerializer.populate(scene, sceneData2, prefabs);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage2")) {
    if (!ownedScenes.has(game.Scenes.get("stage2"))) throw new Error("Conflicting scene registration: stage2");
  } else {
    const scene = new Scene3(game.Logger);
    if (scene.Id !== "stage2") throw new Error("Scene ID mismatch for stage2: " + scene.Id);
    SceneSerializer.populate(scene, sceneData3, prefabs);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage3")) {
    if (!ownedScenes.has(game.Scenes.get("stage3"))) throw new Error("Conflicting scene registration: stage3");
  } else {
    const scene = new Scene4(game.Logger);
    if (scene.Id !== "stage3") throw new Error("Scene ID mismatch for stage3: " + scene.Id);
    SceneSerializer.populate(scene, sceneData4, prefabs);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage4")) {
    if (!ownedScenes.has(game.Scenes.get("stage4"))) throw new Error("Conflicting scene registration: stage4");
  } else {
    const scene = new Scene5(game.Logger);
    if (scene.Id !== "stage4") throw new Error("Scene ID mismatch for stage4: " + scene.Id);
    SceneSerializer.populate(scene, sceneData5, prefabs);
    toAdd.push(scene);
  }
  if (game.Scenes.has("stage5")) {
    if (!ownedScenes.has(game.Scenes.get("stage5"))) throw new Error("Conflicting scene registration: stage5");
  } else {
    const scene = new Scene6(game.Logger);
    if (scene.Id !== "stage5") throw new Error("Scene ID mismatch for stage5: " + scene.Id);
    SceneSerializer.populate(scene, sceneData6, prefabs);
    toAdd.push(scene);
  }
  if (game.Scenes.has("gameover")) {
    if (!ownedScenes.has(game.Scenes.get("gameover"))) throw new Error("Conflicting scene registration: gameover");
  } else {
    const scene = new Scene7(game.Logger);
    if (scene.Id !== "gameover") throw new Error("Scene ID mismatch for gameover: " + scene.Id);
    toAdd.push(scene);
  }
  if (game.Scenes.has("managed-stage-preview")) {
    if (!ownedScenes.has(game.Scenes.get("managed-stage-preview"))) throw new Error("Conflicting scene registration: managed-stage-preview");
  } else {
    const scene = new Scene(game.Logger, { id: "managed-stage-preview" });
    if (scene.Id !== "managed-stage-preview") throw new Error("Scene ID mismatch for managed-stage-preview: " + scene.Id);
    SceneSerializer.populate(scene, sceneData8, prefabs);
    toAdd.push(scene);
  }
  const priorMedia = ownedMedia.get(game) ?? { sources: new Map<string, object>(), sprites: new Map<string, object>() };
  if (game.Sprites.hasSource("logo-managed") && priorMedia.sources.get("logo-managed") !== game.Sprites.sources["logo-managed"]) throw new Error("Conflicting sprite source: logo-managed");
  for (const frame of sheetData0.frames) {
    const id = "logo-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("performer-managed") && priorMedia.sources.get("performer-managed") !== game.Sprites.sources["performer-managed"]) throw new Error("Conflicting sprite source: performer-managed");
  for (const frame of sheetData1.frames) {
    const id = "performer-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("crowd-managed") && priorMedia.sources.get("crowd-managed") !== game.Sprites.sources["crowd-managed"]) throw new Error("Conflicting sprite source: crowd-managed");
  for (const frame of sheetData2.frames) {
    const id = "crowd-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("walker-managed") && priorMedia.sources.get("walker-managed") !== game.Sprites.sources["walker-managed"]) throw new Error("Conflicting sprite source: walker-managed");
  for (const frame of sheetData3.frames) {
    const id = "walker-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("ball-managed") && priorMedia.sources.get("ball-managed") !== game.Sprites.sources["ball-managed"]) throw new Error("Conflicting sprite source: ball-managed");
  for (const frame of sheetData4.frames) {
    const id = "ball-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("horse-managed") && priorMedia.sources.get("horse-managed") !== game.Sprites.sources["horse-managed"]) throw new Error("Conflicting sprite source: horse-managed");
  for (const frame of sheetData5.frames) {
    const id = "horse-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("monkey-managed") && priorMedia.sources.get("monkey-managed") !== game.Sprites.sources["monkey-managed"]) throw new Error("Conflicting sprite source: monkey-managed");
  for (const frame of sheetData6.frames) {
    const id = "monkey-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  if (game.Sprites.hasSource("trapeze-managed") && priorMedia.sources.get("trapeze-managed") !== game.Sprites.sources["trapeze-managed"]) throw new Error("Conflicting sprite source: trapeze-managed");
  for (const frame of sheetData7.frames) {
    const id = "trapeze-managed/" + frame.id;
    if (game.Sprites.hasSprite(id) && priorMedia.sprites.get(id) !== game.Sprites.sprites[id]) throw new Error(`Conflicting sprite frame: ${id}`);
  }
  const addedSources: string[] = [];
  const addedSprites: string[] = [];
  const priorSounds = ownedSounds.get(game) ?? new Map<string, object>();
  if (game.Sounds.getSourceRegistration("managed-stage-clear") && priorSounds.get("managed-stage-clear") !== game.Sounds.getSourceRegistration("managed-stage-clear")) throw new Error("Conflicting sound source: managed-stage-clear");
  const addedSounds: string[] = [];
  const added: Scene[] = [];
  try {
    if (!(game as {managedLaunch?: boolean}).managedLaunch) {
    if (!game.Sounds.getSourceRegistration("managed-stage-clear")) {
      game.Sounds.addSource("managed-stage-clear", soundUrl0);
      addedSounds.push("managed-stage-clear");
    }
    }
    if (!(game as {managedLaunch?: boolean}).managedLaunch) {
    if (!game.Sprites.hasSource("logo-managed")) {
      game.Sprites.addSource("logo-managed", new URL("../content/spritesheets/logo-managed.png", import.meta.url).href);
      addedSources.push("logo-managed");
    }
    for (const frame of sheetData0.frames) {
      const id = "logo-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "logo-managed", { source: "logo-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData0.renderScale, y: -frame.pivot.y * sheetData0.renderScale }, scale: sheetData0.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("performer-managed")) {
      game.Sprites.addSource("performer-managed", new URL("../content/spritesheets/performer-managed.png", import.meta.url).href);
      addedSources.push("performer-managed");
    }
    for (const frame of sheetData1.frames) {
      const id = "performer-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "performer-managed", { source: "performer-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData1.renderScale, y: -frame.pivot.y * sheetData1.renderScale }, scale: sheetData1.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("crowd-managed")) {
      game.Sprites.addSource("crowd-managed", new URL("../content/spritesheets/crowd-managed.png", import.meta.url).href);
      addedSources.push("crowd-managed");
    }
    for (const frame of sheetData2.frames) {
      const id = "crowd-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "crowd-managed", { source: "crowd-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData2.renderScale, y: -frame.pivot.y * sheetData2.renderScale }, scale: sheetData2.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("walker-managed")) {
      game.Sprites.addSource("walker-managed", new URL("../content/spritesheets/walker-managed.png", import.meta.url).href);
      addedSources.push("walker-managed");
    }
    for (const frame of sheetData3.frames) {
      const id = "walker-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "walker-managed", { source: "walker-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData3.renderScale, y: -frame.pivot.y * sheetData3.renderScale }, scale: sheetData3.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("ball-managed")) {
      game.Sprites.addSource("ball-managed", new URL("../content/spritesheets/ball-managed.png", import.meta.url).href);
      addedSources.push("ball-managed");
    }
    for (const frame of sheetData4.frames) {
      const id = "ball-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "ball-managed", { source: "ball-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData4.renderScale, y: -frame.pivot.y * sheetData4.renderScale }, scale: sheetData4.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("horse-managed")) {
      game.Sprites.addSource("horse-managed", new URL("../content/spritesheets/horse-managed.png", import.meta.url).href);
      addedSources.push("horse-managed");
    }
    for (const frame of sheetData5.frames) {
      const id = "horse-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "horse-managed", { source: "horse-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData5.renderScale, y: -frame.pivot.y * sheetData5.renderScale }, scale: sheetData5.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("monkey-managed")) {
      game.Sprites.addSource("monkey-managed", new URL("../content/spritesheets/monkey-managed.png", import.meta.url).href);
      addedSources.push("monkey-managed");
    }
    for (const frame of sheetData6.frames) {
      const id = "monkey-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "monkey-managed", { source: "monkey-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData6.renderScale, y: -frame.pivot.y * sheetData6.renderScale }, scale: sheetData6.renderScale });
        addedSprites.push(id);
      }
    }
    if (!game.Sprites.hasSource("trapeze-managed")) {
      game.Sprites.addSource("trapeze-managed", new URL("../content/spritesheets/trapeze-managed.png", import.meta.url).href);
      addedSources.push("trapeze-managed");
    }
    for (const frame of sheetData7.frames) {
      const id = "trapeze-managed/" + frame.id;
      if (!game.Sprites.hasSprite(id)) {
        game.Sprites.addSprite(id, "trapeze-managed", { source: "trapeze-managed", spriteCoordinates: frame.rect, renderOffset: { x: -frame.pivot.x * sheetData7.renderScale, y: -frame.pivot.y * sheetData7.renderScale }, scale: sheetData7.renderScale });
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
  priorMedia.sources.set("logo-managed", game.Sprites.sources["logo-managed"]);
  for (const frame of sheetData0.frames) {
    const id = "logo-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("performer-managed", game.Sprites.sources["performer-managed"]);
  for (const frame of sheetData1.frames) {
    const id = "performer-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("crowd-managed", game.Sprites.sources["crowd-managed"]);
  for (const frame of sheetData2.frames) {
    const id = "crowd-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("walker-managed", game.Sprites.sources["walker-managed"]);
  for (const frame of sheetData3.frames) {
    const id = "walker-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("ball-managed", game.Sprites.sources["ball-managed"]);
  for (const frame of sheetData4.frames) {
    const id = "ball-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("horse-managed", game.Sprites.sources["horse-managed"]);
  for (const frame of sheetData5.frames) {
    const id = "horse-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("monkey-managed", game.Sprites.sources["monkey-managed"]);
  for (const frame of sheetData6.frames) {
    const id = "monkey-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  priorMedia.sources.set("trapeze-managed", game.Sprites.sources["trapeze-managed"]);
  for (const frame of sheetData7.frames) {
    const id = "trapeze-managed/" + frame.id;
    priorMedia.sprites.set(id, game.Sprites.sprites[id]);
  }
  ownedMedia.set(game, priorMedia);
  priorSounds.set("managed-stage-clear", game.Sounds.getSourceRegistration("managed-stage-clear")!);
  ownedSounds.set(game, priorSounds);
}
