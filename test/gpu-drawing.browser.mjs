/** Run in a WebGL2 browser with the built SDK namespace. */
export function checkGpuDrawing({ Game }) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  class Probe extends Game { onReady() {} onDisengaged() {} }
  const make = () => new Probe({ name:'GPU', viewport:{width:32,height:32,dpr:1,bgColor:'#000'} })
  const renderer = make().Viewport
  renderer.attachCanvas(canvas)
  const shared = renderer.Three
  const gl = canvas.getContext('webgl2')
  function pixel(x, expected) {
    const rgba = new Uint8Array(4)
    gl.readPixels(x, 16, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
    if (expected.some((v, i) => Math.abs(v - rgba[i]) > 3))
      throw Error('Wrong pixel at ' + x + ': ' + rgba.join(','))
  }
  const sprite = document.createElement('canvas')
  sprite.width = 2
  sprite.height = 1
  const pen = sprite.getContext('2d')
  pen.fillStyle = 'white'
  pen.fillRect(1, 0, 1, 1)
  try {
    let duplicate
    try { make().Viewport.attachCanvas(canvas) } catch (error) { duplicate = error }
    if (!String(duplicate).includes('surface-busy')) throw Error('Duplicate viewport')
    renderer.clear()
    renderer.drawRect(0, 0, 16, 32, '#f00')
    renderer.setBlendMode('additive')
    renderer.Draw.globalAlpha = .5
    renderer.drawRect(0, 0, 16, 32, '#00f')
    renderer.Draw.globalAlpha = 1
    renderer.setBlendMode('normal')
    renderer.Draw.imageTint = '#0f0'
    renderer.Draw.drawImage(sprite, 1, 0, 1, 1, 16, 0, 16, 32)
    renderer.Draw.imageTint = '#fff'
    renderer.flush()
    pixel(8, [255, 0, 128])
    pixel(24, [0, 255, 0])
    pen.fillStyle = 'blue'
    pen.fillRect(1, 0, 1, 1)
    renderer.Draw.invalidateImage(sprite)
    renderer.Draw.drawImage(sprite, 1, 0, 1, 1, 16, 0, 16, 32)
    renderer.flush()
    pixel(24, [0, 0, 255])
    renderer.setPostProcess({ tint: '#0f0' })
    renderer.drawRect(0, 0, 32, 32, '#fff')
    renderer.flush()
    pixel(8, [0, 255, 0])
  } finally {
    renderer.detachCanvas()
  }
  if (shared.status !== 'disposed') throw Error('Leaked viewport')

  class Preview extends Game { onReady() {} onDisengaged() {} }
  const game = new Preview({ name: 'GPU effects', viewport: { width: 32, height: 32, dpr: 1 } })
  const view = game.Viewport
  view.setPostProcess({ tint: '#808080' })
  const host = document.createElement('div')
  const display = game.mount(host, { deferStart: true })
  try {
    const context = display.getContext('webgl2')
    for (const value of [128, 192]) {
      if (value === 192) view.setPostProcess({ tint: '#c0c0c0' })
      view.clear()
      view.drawRect(0, 0, 16, 32, '#fff')
      const ui = view.Draw
      ui.fillStyle = '#fff'
      ui.fillRect(16, 0, 16, 32)
      view.flush()
      for (const x of [8, 24]) {
        const pixel = new Uint8Array(4)
        context.readPixels(x, 16, 1, 1, context.RGBA, context.UNSIGNED_BYTE, pixel)
        if (Math.abs(pixel[0] - value) > 3) throw Error('Incorrect combined tint at '+x+': '+pixel)
      }
    }
  } finally { game.unmount() }
}
