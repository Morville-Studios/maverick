import { Scene, OrthographicCamera, Color } from 'three'
import {openSurface} from './surface.js'
import {strictScreens,type ScreenOptions} from './glyph-atlas.js'
import {ScreenPasses,frameStats} from './passes.js'
import {validateScreen,type ScreenPass} from './scene.js'
export {ViewportError} from './viewport-error.js'
export type {ScreenPass, ScreenItem, ScreenEffects} from './scene.js'

/** Screen-only projects can omit model loading, world lighting and animation. */
export function createScreenViewport(canvas:HTMLCanvasElement,options?:ScreenOptions){
  const surface=openSurface(canvas,true,()=>passes.dispose())
  const {renderer,status,resize}=surface
  if(options?.strictGPU)strictScreens.set(renderer,{glyphs:options.glyphs})
  const passes=new ScreenPasses(renderer)
  const scene=new Scene(), camera=new OrthographicCamera(), color=new Color()
  scene.background=color
  return {
    resize,
    get status(){return status()},
    render2D(pass:ScreenPass,background=0){
      surface.ensureLive()
      if(status()!=='ready')return frameStats(renderer,status(),false)
      validateScreen(pass,renderer.capabilities.maxTextureSize)
      color.setHex(background)
      passes.render(scene,camera,{nodes:[],overlays:[pass],camera:{
        kind:'orthographic',height:1,position:[0,0,1],target:[0,0,0]
      }},()=>{throw Error('Unexpected world surface')},false)
      return frameStats(renderer,status(),true)
    },
    dispose(){surface.dispose(()=>strictScreens.delete(renderer))}
  }
}

/** Tile dimensions in pixels used for isometric 2.5D projection helpers. */
export interface IsometricTileSize {
  /** Full diamond width of one tile in logical pixels. */
  tileWidth: number;
  /** Full diamond height of one tile in logical pixels. */
  tileHeight: number;
}

/** Converts 2D/2.5D world grid coordinates to isometric screen coordinates. */
export function worldToIso(
  x: number,
  y: number,
  z = 0,
  tile: IsometricTileSize = { tileWidth: 64, tileHeight: 32 }
): {x:number,y:number} {
  return {
    x: (x - y) * (tile.tileWidth / 2),
    y: (x + y) * (tile.tileHeight / 2) - z,
  };
}

/** Converts isometric screen coordinates back to 2D world grid coordinates (at z = 0). */
export function isoToWorld(
  screenX: number,
  screenY: number,
  tile: IsometricTileSize = { tileWidth: 64, tileHeight: 32 }
): {x:number,y:number} {
  const halfW = tile.tileWidth / 2;
  const halfH = tile.tileHeight / 2;
  return {
    x: (screenX / halfW + screenY / halfH) / 2,
    y: (screenY / halfH - screenX / halfW) / 2,
  };
}
