import {fileURLToPath} from 'node:url'

// Keep the published packages immutable. Only intercept the renderer's Three import.
export function cinematicSurface(){
  const bridge=fileURLToPath(new URL('./bridge.js',import.meta.url)).replaceAll('\\','/')
  return {
    name:'maverick-cinematic-surface',enforce:'pre',
    config(){return {optimizeDeps:{include:['three','three/addons/csm/CSM.js','three/addons/csm/CSMShader.js','three/addons/lights/RectAreaLightUniformsLib.js','three/addons/loaders/GLTFLoader.js','three/addons/utils/SkeletonUtils.js'],exclude:['@morvillestudios/maverick-render3d']}}},
    resolveId(id,from){
      if(id==='three'&&from?.replaceAll('\\','/').includes('/@morvillestudios/maverick-render3d/dist/'))return bridge
    }
  }
}
