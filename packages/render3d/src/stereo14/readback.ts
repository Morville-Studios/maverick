import {flipRows} from '../display-read.js'

// Private to one synchronous group. Ordinary bank captures stay direct.
export const groupRead = Symbol('stereo readback')

/** Reuse transfer storage without charging one view's wait to its successor. */
export class StereoReadback {
  private gl?: WebGL2RenderingContext
  private width = 0
  private height = 0
  private buffer?: WebGLBuffer
  private submitted = 0

  constructor(private readonly count: number) {}

  read(gl: WebGL2RenderingContext, pixels: Uint8Array) {
    if (!this.gl) {
      this.gl = gl
      this.width = gl.drawingBufferWidth
      this.height = gl.drawingBufferHeight
    }
    const {width, height} = this
    if (this.gl !== gl || width !== gl.drawingBufferWidth || height !== gl.drawingBufferHeight ||
        pixels.length !== width * height * 4 || this.submitted >= this.count || gl.isContextLost()) {
      throw Error('Stereo readback interrupted')
    }
    const target = gl.PIXEL_PACK_BUFFER
    const previous = gl.getParameter(gl.PIXEL_PACK_BUFFER_BINDING)
    try {
      if (!this.buffer) {
        const buffer = gl.createBuffer()
        if (!buffer) throw Error('Stereo readback allocation failed')
        this.buffer = buffer
        gl.bindBuffer(target, buffer)
        gl.bufferData(target, pixels.length, gl.STREAM_READ)
      } else gl.bindBuffer(target, this.buffer)
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, 0)
      this.check(gl)
      gl.getBufferSubData(target, 0, pixels)
      this.check(gl)
      flipRows(pixels, width, height)
      this.submitted++
    } finally {
      gl.bindBuffer(target, previous)
    }
  }

  private check(gl: WebGL2RenderingContext) {
    if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Stereo transfer failed')
  }

  complete() {
    if (this.submitted !== this.count) throw Error('Incomplete stereo transfer')
  }

  dispose() {
    if (this.buffer) this.gl!.deleteBuffer(this.buffer)
    this.buffer = undefined
  }
}
