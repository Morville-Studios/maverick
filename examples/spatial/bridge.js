// Private example adapter for the pinned viewport. Only its 'three' import
// resolves here. No prototype changes, renderer fork or second GL context.
import * as T from 'three'
export * from 'three'
const owners = new WeakMap()
export function surface(canvas) {
  const renderer = owners.get(canvas)
  if (!renderer) throw Error('Viewport did not acquire the expected Three.js surface')
  return renderer
}
export class WebGLRenderer extends T.WebGLRenderer {
  constructor(settings) {
    super(settings)
    owners.set(settings.canvas, this)
    const draw = this.render.bind(this)
    this.render = (scene, camera) => {
      if (!this.present) return draw(scene, camera)
      this.present(scene, camera, (view = camera, content = scene) => draw(content, view))
    }
  }
}
