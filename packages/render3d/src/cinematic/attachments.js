// Root nodes and evaluated joints use the same world space. Validate every
// binding before moving any object so a bad sibling cannot leave a partial pose.
export function attachProps(roots, viewport, bindings) {
  const available = new Map()
  for (const object of roots) {
    const id = object.userData.frameNodeId
    if (id) available.set(id, available.has(id) ? null : object)
  }
  const actors = new Map()
  const moves = bindings.map(({node, actor, joint, offset = [0,0,0]}) => {
    const object = available.get(node)
    if (!object) throw Error('Missing or ambiguous attachment root ' + node)
    available.delete(node)
    if (!actors.has(actor)) actors.set(actor, viewport.joints(actor))
    const pose = actors.get(actor)
    const point = Object.hasOwn(pose, joint) && pose[joint]
    if (!point) throw Error('Missing attachment joint ' + actor + '/' + joint)
    if (!Array.isArray(offset) || offset.length !== 3 || !offset.every(Number.isFinite))
      throw RangeError('Invalid attachment offset ' + node)
    return {object, position: point.map((value, i) => value + offset[i])}
  })
  for (const {object, position} of moves) object.position.fromArray(position)
}
