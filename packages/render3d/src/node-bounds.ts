import {Box3, Euler, Matrix4, Quaternion, Vector3} from 'three'
import type {Node3D} from './scene.js'

/** World-axis bounds of a validated primitive, including inherited transforms. */
export function nodeBounds3D(n:Node3D,byId:ReadonlyMap<string,Node3D>){
  const transform=new Matrix4()
  for(let p:Node3D|undefined=n;p;p=p.parent?byId.get(p.parent):undefined){
    const local=new Matrix4().compose(new Vector3(...p.position??[0,0,0]),
      new Quaternion().setFromEuler(new Euler(...p.rotation??[0,0,0])),new Vector3(...p.scale??[1,1,1]))
    transform.premultiply(local)
  }
  return new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5)).applyMatrix4(transform)
}
