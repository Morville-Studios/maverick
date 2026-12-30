import type { Mesh, MeshStandardMaterial } from 'three'
import type { Surface } from './scene.js'

// Older Avatarium GLBs have material names but no surface metadata.
export function inferSurface(m: MeshStandardMaterial): Surface {
  const role: unknown = m.userData.surface
  if (role === 'skin' || role === 'eye' || role === 'hair' || role === 'oral' ||
      role === 'fabric' || role === 'standard') return role
  const name = m.name
  if (/^(bodySkin|paleSkin|headSkin)$/.test(name)) return 'skin'
  if (name === 'eyeBallMat') return 'eye'
  if (name === 'teethMat' || name === 'tongueMat') return 'oral'
  if (/^(crop|coil|short\d+|bob\d+|braid\d+|long\d+|ponytail\d+|brow)Mat$/.test(name)) return 'hair'
  if (/^(top|swimwear|outerwear|bottom|pants|headwear|Footwear)$/.test(name)) return 'fabric'
  return 'standard'
}

// Share geometry, palette and morph weights. Only the core writes depth or
// casts shadows. This prevents wisps from masking solid strands behind them.
const fringe=new WeakMap<Mesh,Mesh>()
export function studioFringe(mesh:Mesh){return fringe.get(mesh)}
export function feather(mesh: Mesh, core: MeshStandardMaterial) {
  const layer = mesh.clone(false)
  layer.name = ''
  layer.position.set(0,0,0)
  layer.quaternion.identity()
  layer.scale.setScalar(1)
  layer.updateMatrix()
  layer.morphTargetInfluences = mesh.morphTargetInfluences
  layer.castShadow = false
  layer.onBeforeRender = () => { layer.receiveShadow = mesh.receiveShadow }
  const tips = core.clone()
  tips.transparent = true
  tips.depthWrite = false
  tips.forceSinglePass = true
  tips.alphaTest = .05
  tips.color = core.color
  applyStudio(tips,'hair',true)
  layer.material = tips
  fringe.set(mesh,layer)
  mesh.add(layer)
  return tips
}

// Keep the standard BRDF, skinning, normal maps, shadow sampling and output
// transform. All additions operate in linear light before Three encodes sRGB.
export function applyStudio(m: MeshStandardMaterial, surface: Surface, tips = false) {
  if (!tips && surface === 'hair' && m.alphaTest > 0) m.alphaTest = .62
  m.customProgramCacheKey = () => 'studio-1-' + surface + (tips ? '-tips' : '')
  m.onBeforeCompile = shader => {
    const hook = (chunk: string, code: string) => {
      const marker = '#include <' + chunk + '>'
      if (!shader.fragmentShader.includes(marker)) throw Error('Missing studio hook ' + chunk)
      shader.fragmentShader = shader.fragmentShader.replace(marker, code + '\n' + marker)
    }
    if (tips) hook('roughnessmap_fragment', 'if (diffuseColor.a >= .62) discard; diffuseColor.a = .85*smoothstep(.05,.62,diffuseColor.a);')
    hook('lights_physical_fragment', /* glsl */ `
      #ifdef USE_ROUGHNESSMAP
        vec3 packedMR = texture2D(roughnessMap, vRoughnessMapUv).rgb;
        float cavity = ${surface === 'fabric' ? '1.0' : 'packedMR.r'};
        ${surface === 'fabric' ? '' : 'roughnessFactor = roughness * (.55 + .9 * packedMR.g);'}
      #else
        float cavity = 1.0;
        ${surface === 'skin' ? 'roughnessFactor = .50;' : ''}
      #endif
      ${surface === 'hair' ? 'roughnessFactor = max(.78, roughnessFactor);' : ''}
      ${surface === 'fabric' ? `
        roughnessFactor = max(.65, roughnessFactor);
        #ifdef USE_MAP
          // Weave relief from the existing albedo, in view-space metres.
          vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
          vec3 a = cross(dy,normal), b = cross(normal,dx);
          float det = dot(dx,a);
          float yarn = sampledDiffuseColor.r;
          normal = normalize(normal - .00028 * sign(det) *
            (a*dFdx(yarn) + b*dFdy(yarn)) / max(abs(det),1e-8));
        #endif` : ''}
    `)
    const spec = surface === 'skin' ? '.32' : surface === 'hair' ? '.035' : surface === 'fabric' ? '.09' : '.65'
    const env = surface === 'skin' ? '.22' : surface === 'hair' ? '.08' : surface === 'fabric' ? '.17' : '1.0'
    hook('opaque_fragment', /* glsl */ `
      vec3 nWorld = inverseTransformDirection(normal,viewMatrix);
      vec3 reflection = inverseTransformDirection(reflect(-geometryViewDir,normal),viewMatrix);
      float facing = saturate(dot(normal,geometryViewDir));
      float edge = 1.0-facing;
      vec3 base = diffuseColor.rgb;
      vec3 sky = mix(vec3(.12,.14,.20),vec3(.28,.36,.52),.5+.5*nWorld.y);
      float fill = saturate(.48+.35*facing-.28*nWorld.y);
      vec3 bounce = sky * (1.0-.45*metalnessFactor) * cavity
        + .23 * fill * vec3(.95,.98,1.02) * (1.0-metalnessFactor);
      vec3 environment = mix(vec3(.04,.05,.08),vec3(.18,.28,.44),.5+.5*reflection.y);
      bounce = base*bounce + environment * mix(vec3(.04),base,metalnessFactor) *
        (.35+.65*edge*edge*edge*edge) * (1.1-.6*material.roughness) * cavity * ${env};
      outgoingLight += bounce * ambientLightColor - reflectedLight.indirectDiffuse
        - (1.0-${spec})*reflectedLight.directSpecular;
      ${surface === 'skin' ? `
        #if NUM_DIR_LIGHTS > 0
          float key = dot(normal,directionalLights[0].direction);
          float band = smoothstep(-.65,.15,key)*(1.0-smoothstep(.05,.70,key));
          outgoingLight += base * (.11*saturate((key+.32)/1.32)+.08*band*vec3(.88,.34,.22))
            * mix(directionalLights[0].color,directLight.color,.81);
        #endif` : ''}
      ${surface === 'eye' ? 'outgoingLight += ambientLightColor * 1.2 * pow(saturate(dot(reflection,normalize(vec3(-.48,.65,.69)))),280.0);' : ''}
      ${surface === 'fabric' ? 'outgoingLight += ambientLightColor * sqrt(max(base,vec3(0.0))) * edge*edge*edge * .085;' : ''}
      ${surface === 'oral' ? 'outgoingLight *= .45;' : ''}
      // A soft toe preserves detail in near-black hair and deep fabric dyes.
      vec3 x = max(outgoingLight,vec3(0.0));
      x += ambientLightColor * .005 / (1.0+20.0*x);
      outgoingLight = saturate((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));
    `)
  }
}
