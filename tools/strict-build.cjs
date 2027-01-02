'use strict'
// Build-time only. Validate the whole input before changing Three's optional
// browser capability probe. Never modify node_modules or the page environment.
const {createHash}=require('node:crypto')
const inputs={
  'build/three.module.js':'c8211c69345d2e9949dc7a8ac969380497aa0600a5a8ac6a459c8cd02dd9cb8a',
  'src/renderers/webgl/WebGLTextures.js':'b163f0d958d36ed9985ebecfa8b69e6496642bb26e56a5af1b499a92b350ff79'
}
exports.strictThreePlugin=function strictThreePlugin(){
  let seen=false
  return {
    name:'maverick-strict-three',enforce:'pre',
    config(){return {optimizeDeps:{exclude:['three','@morvillestudios/maverick']}}},
    transform(code,id){
      const path=id.split('?')[0].replaceAll('\\','/')
      const key=Object.keys(inputs).find(file=>path.endsWith('/three/'+file))
      if(!key)return
      code=code.replaceAll('\r\n','\n')
      if(createHash('sha256').update(code).digest('hex')!==inputs[key])
        throw Error('Strict GPU requires the unmodified Three.js 0.180.0 ESM build')
      const start=code.indexOf('let useOffscreenCanvas = false;')
      const resize=code.indexOf('function resizeImage(',start)
      const guard=code.indexOf('if ( scale < 1 ) {',resize)
      const end=code.indexOf('function textureNeedsGenerateMipmaps(',guard)
      if(start<0||resize<0||guard<0||end<0)throw Error('Unexpected Three.js texture loader')
      seen=true
      return {code:code.slice(0,start)+code.slice(resize,guard)+
        'if (scale < 1) throw RangeError("Strict GPU texture exceeds device limits"); return image; }\n'+code.slice(end),map:null}
    },
    generateBundle(){if(!seen)throw Error('Strict GPU requires bundled Three.js WebGL2')}
  }
}
