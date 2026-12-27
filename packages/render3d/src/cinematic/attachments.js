import {Matrix4,Vector3} from 'three'
import {worlds} from '../passes.js'

function checkPoint(point,label,node){
  if(!Array.isArray(point)||point.length!==3||![point[0],point[1],point[2]].every(Number.isFinite))
    throw RangeError('Invalid attachment '+label+' '+node)
}

// Root nodes and evaluated joints use the same world space. Validate every
// binding before moving any object so a bad sibling cannot leave a partial pose.
export function attachProps(roots, viewport, bindings) {
  const available = new Map()
  for (const object of roots) {
    const id = object.userData.frameNodeId
    if (id) available.set(id, available.has(id) ? null : object)
  }
  const actors = new Map()
  const moves = bindings.map(({node, actor, joint, offset = [0,0,0], pivot, space='world'}) => {
    const object = available.get(node)
    if (!object) throw Error('Missing or ambiguous attachment root ' + node)
    available.delete(node)
    checkPoint(offset,'offset',node)
    if(pivot!==undefined)checkPoint(pivot,'pivot',node)
    if(space==='joint'){
      const matrix=new Matrix4().compose(new Vector3(...offset),object.quaternion,object.scale)
      if(pivot)matrix.multiply(new Matrix4().makeTranslation(-pivot[0],-pivot[1],-pivot[2]))
      // Preserve shear under nonuniform joint scale, just as rigid actors do.
      return {object,matrix:matrix.premultiply(worlds.get(viewport).jointMatrix(actor,joint))}
    }
    if(space!=='world')throw RangeError('Invalid attachment space '+node)
    if (!actors.has(actor)) actors.set(actor, viewport.joints(actor))
    const pose = actors.get(actor)
    const point = Object.hasOwn(pose, joint) && pose[joint]
    if (!point) throw Error('Missing attachment joint ' + actor + '/' + joint)
    const position=new Vector3(...point).add(new Vector3(...offset))
    if(pivot)position.sub(new Vector3(...pivot).multiply(object.scale).applyQuaternion(object.quaternion))
    return {object,position}
  })
  for(const {object,position,matrix} of moves){
    if(matrix){
      object.matrix.copy(matrix)
      object.matrixAutoUpdate=false
      object.matrixWorldNeedsUpdate=true
    }else object.position.copy(position)
  }
}
