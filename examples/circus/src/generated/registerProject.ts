// Generated from maverick.project.json. Do not edit.
import type { Game, Scene } from 'maverick';
import { TitleScene as Scene0 } from "../content/scenes/TitleScene.js";
import { StageSelectScene as Scene1 } from "../content/scenes/StageSelectScene.js";
import { Stage1LionScene as Scene2 } from "../content/scenes/Stage1LionScene.js";
import { Stage2TightropeScene as Scene3 } from "../content/scenes/Stage2TightropeScene.js";
import { Stage3BallScene as Scene4 } from "../content/scenes/Stage3BallScene.js";
import { Stage4HorseScene as Scene5 } from "../content/scenes/Stage4HorseScene.js";
import { Stage5TrapezeScene as Scene6 } from "../content/scenes/Stage5TrapezeScene.js";
import { GameOverScene as Scene7 } from "../content/scenes/GameOverScene.js";

const ownedScenes = new WeakMap<object, Function>();

export function registerProject(game: Game): void {
  const toAdd: Array<{ scene: Scene; ctor: Function }> = [];
  if (game.Scenes.has("title")) {
    if (ownedScenes.get(game.Scenes.get("title")) !== Scene0) {
      throw new Error("Conflicting scene registration: title");
    }
  } else {
    const scene = new Scene0(game.Logger);
    if (scene.Id !== "title") {
      throw new Error("Scene ID mismatch for title: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene0 });
  }
  if (game.Scenes.has("stage-select")) {
    if (ownedScenes.get(game.Scenes.get("stage-select")) !== Scene1) {
      throw new Error("Conflicting scene registration: stage-select");
    }
  } else {
    const scene = new Scene1(game.Logger);
    if (scene.Id !== "stage-select") {
      throw new Error("Scene ID mismatch for stage-select: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene1 });
  }
  if (game.Scenes.has("stage1")) {
    if (ownedScenes.get(game.Scenes.get("stage1")) !== Scene2) {
      throw new Error("Conflicting scene registration: stage1");
    }
  } else {
    const scene = new Scene2(game.Logger);
    if (scene.Id !== "stage1") {
      throw new Error("Scene ID mismatch for stage1: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene2 });
  }
  if (game.Scenes.has("stage2")) {
    if (ownedScenes.get(game.Scenes.get("stage2")) !== Scene3) {
      throw new Error("Conflicting scene registration: stage2");
    }
  } else {
    const scene = new Scene3(game.Logger);
    if (scene.Id !== "stage2") {
      throw new Error("Scene ID mismatch for stage2: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene3 });
  }
  if (game.Scenes.has("stage3")) {
    if (ownedScenes.get(game.Scenes.get("stage3")) !== Scene4) {
      throw new Error("Conflicting scene registration: stage3");
    }
  } else {
    const scene = new Scene4(game.Logger);
    if (scene.Id !== "stage3") {
      throw new Error("Scene ID mismatch for stage3: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene4 });
  }
  if (game.Scenes.has("stage4")) {
    if (ownedScenes.get(game.Scenes.get("stage4")) !== Scene5) {
      throw new Error("Conflicting scene registration: stage4");
    }
  } else {
    const scene = new Scene5(game.Logger);
    if (scene.Id !== "stage4") {
      throw new Error("Scene ID mismatch for stage4: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene5 });
  }
  if (game.Scenes.has("stage5")) {
    if (ownedScenes.get(game.Scenes.get("stage5")) !== Scene6) {
      throw new Error("Conflicting scene registration: stage5");
    }
  } else {
    const scene = new Scene6(game.Logger);
    if (scene.Id !== "stage5") {
      throw new Error("Scene ID mismatch for stage5: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene6 });
  }
  if (game.Scenes.has("gameover")) {
    if (ownedScenes.get(game.Scenes.get("gameover")) !== Scene7) {
      throw new Error("Conflicting scene registration: gameover");
    }
  } else {
    const scene = new Scene7(game.Logger);
    if (scene.Id !== "gameover") {
      throw new Error("Scene ID mismatch for gameover: " + scene.Id);
    }
    toAdd.push({ scene, ctor: Scene7 });
  }
  for (const entry of toAdd) {
    ownedScenes.set(entry.scene, entry.ctor);
    game.Scenes.add(entry.scene);
  }
}
