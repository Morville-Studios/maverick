import { Matrix4, Object3D, SkinnedMesh, Sphere } from 'three'
import type { AnimatedBounds3D } from './scene.js'

// A native mesh sphere lets each colour, shadow, reflection and XR frustum
// decide independently. Never hide the actor root based on a single camera.
export class AnimatedBounds {
  private readonly tracked: {mesh:SkinnedMesh, sphere:Sphere, previous:Sphere|null}[] = []
  private readonly inverse = new Matrix4()
  private active = false

  constructor(private readonly root:Object3D) {
    root.traverse(mesh=>{
      if(mesh instanceof SkinnedMesh)this.tracked.push({mesh,sphere:new Sphere(),previous:null})
    })
  }

  update(bound?:AnimatedBounds3D,revision?:number) {
    const current = bound && Number.isSafeInteger(revision) && revision! >= 0 && revision===bound.revision &&
      bound.center?.length===3 && bound.center.every(Number.isFinite) && Number.isFinite(bound.radius) && bound.radius>0
    if(!current && !this.active)return
    if(current)this.root.updateMatrixWorld(true)
    for(const entry of this.tracked){
      const {mesh,sphere}=entry
      if(!this.active)entry.previous=mesh.boundingSphere
      if(current){
        const matrix=mesh.matrixWorld
        const scale=matrix.getMaxScaleOnAxis()
        const det=matrix.determinant()
        if(Number.isFinite(det)&&Math.abs(det)>1e-12&&Number.isFinite(scale)&&scale>0){
          sphere.center.fromArray(bound.center).applyMatrix4(this.inverse.copy(matrix).invert())
          // Frustum.intersectsObject transforms the local sphere back using
          // the maximum axis scale. Include a tolerance at grazing planes.
          sphere.radius=(bound.radius+1e-5)/scale
          if(Number.isFinite(sphere.center.lengthSq())&&Number.isFinite(sphere.radius)){
            mesh.boundingSphere=sphere
            mesh.frustumCulled=true
            continue
          }
        }
      }
      mesh.frustumCulled=false
      // Three initializes the sphere lazily to null despite its declared type.
      mesh.boundingSphere=entry.previous!
    }
    this.active=!!current
  }
}

