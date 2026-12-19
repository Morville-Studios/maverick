import * as T from 'three'
import {GLTFLoader} from './node_modules/three/examples/jsm/loaders/GLTFLoader.js'

export async function create(canvas,bytes,clip){
  const renderer=new T.WebGLRenderer({canvas,antialias:false})
  renderer.setClearColor(0x202733)
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(32,canvas.width/canvas.height,.05,50)
  camera.position.set(0,.95,4.05)
  const light=new T.DirectionalLight(0xffffff,.82*Math.PI)
  light.position.set(.4,.8,1)
  scene.add(light,new T.AmbientLight(0xffffff,.38*Math.PI))
  const model=await new GLTFLoader().parseAsync(bytes,'')
  scene.add(model.scene)
  const mixer=new T.AnimationMixer(model.scene)
  const action=mixer.clipAction(model.animations.find(a=>a.name===clip))
  action.play()
  const bones=[],resources=new Set()
  model.scene.traverse(o=>{
    if(o.isBone)bones.push(o)
    if(!o.isMesh)return
    resources.add(o.geometry)
    resources.add(o.material)
    if(o.skeleton)resources.add(o.skeleton)
    for(const t of Object.values(o.material))if(t?.isTexture)resources.add(t)
  })
  return {
    draw(t){mixer.setTime(t);renderer.render(scene,camera)},
    joints(){return Object.fromEntries(bones.map(o=>[o.name,o.getWorldPosition(new T.Vector3()).toArray()]))},
    dispose(){
      mixer.stopAllAction()
      for(const r of resources){r.dispose();r.image?.close?.()}
      renderer.dispose()
    }
  }
}
