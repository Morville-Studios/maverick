/** Blend modes supported by `GameViewport` and `WebGL2Renderer`. */
export type ViewportBlendMode = 'normal' | 'additive' | 'multiply';

/** Post-processing effect settings for `WebGL2Renderer` and `GameViewport.setPostProcess`. */
export interface PostProcessConfig {
  /** Vignette edge darkening intensity in `0..1` (default `0`). */
  vignette?: number;
  /** Additive bloom/glow boost in `0..1` (default `0`). */
  glow?: number;
  /** Optional screen-space CSS hex color tint (e.g. `'#ffeedd'`). */
  tint?: string;
}

const VS_SOURCE = `#version 300 es
precision mediump float;
layout(location = 0) in vec2 a_pos;
layout(location = 1) in vec2 a_uv;
layout(location = 2) in vec4 a_color;
uniform vec2 u_resolution;
out vec2 v_uv;
out vec4 v_color;
void main() {
  vec2 clip = (a_pos / u_resolution) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_color = a_color;
}`;

const FS_SOURCE = `#version 300 es
precision mediump float;
in vec2 v_uv;
in vec4 v_color;
uniform sampler2D u_tex;
uniform float u_useTex;
out vec4 outColor;
void main() {
  vec4 texColor = u_useTex > 0.5 ? texture(u_tex, v_uv) : vec4(1.0);
  outColor = texColor * v_color;
}`;

const FLOATS_PER_VERTEX = 8; // x, y, u, v, r, g, b, a
const VERTICES_PER_QUAD = 6;

/** Parses CSS hex (`#rgb` / `#rrggbb`) or returns white `[1,1,1,1]`. */
export function parseCssColorRgba(color: string, alpha = 1): [number, number, number, number] {
  if (typeof color === 'string' && color.startsWith('#')) {
    const hex = color.slice(1);
    if (hex.length === 3) {
      const r = parseInt(hex[0] + hex[0], 16) / 255;
      const g = parseInt(hex[1] + hex[1], 16) / 255;
      const b = parseInt(hex[2] + hex[2], 16) / 255;
      return [r, g, b, alpha];
    }
    if (hex.length === 6) {
      const r = parseInt(hex.slice(0, 2), 16) / 255;
      const g = parseInt(hex.slice(2, 4), 16) / 255;
      const b = parseInt(hex.slice(4, 6), 16) / 255;
      return [r, g, b, alpha];
    }
  }
  return [1, 1, 1, alpha];
}

/**
 * Lightweight zero-dependency WebGL2 2D batched quad renderer.
 */
export class WebGL2Renderer {
  private _gl: WebGL2RenderingContext;
  private _program: WebGLProgram;
  private _vao: WebGLVertexArrayObject;
  private _vbo: WebGLBuffer;
  private _maxQuads: number;
  private _buffer: Float32Array;
  private _quadCount = 0;
  private _width: number;
  private _height: number;
  private _currentTexture: WebGLTexture | null = null;
  private _currentUseTex = false;
  private _currentBlend: ViewportBlendMode = 'normal';
  private _textures: Map<object, WebGLTexture> = new Map();
  private _uResolution: WebGLUniformLocation | null;
  private _uTex: WebGLUniformLocation | null;
  private _uUseTex: WebGLUniformLocation | null;
  private _postProcess: Required<PostProcessConfig> = { vignette: 0, glow: 0, tint: '#ffffff' };

  constructor(gl: WebGL2RenderingContext, logicalWidth: number, logicalHeight: number, maxQuads = 2048) {
    this._gl = gl;
    this._maxQuads = maxQuads;
    this._width = logicalWidth;
    this._height = logicalHeight;
    this._buffer = new Float32Array(maxQuads * VERTICES_PER_QUAD * FLOATS_PER_VERTEX);

    const vs = this.compileShader(gl.VERTEX_SHADER, VS_SOURCE);
    const fs = this.compileShader(gl.FRAGMENT_SHADER, FS_SOURCE);
    const prog = gl.createProgram();
    if (!prog) throw new Error('Failed to create WebGL2 program.');
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`WebGL2 link error: ${gl.getProgramInfoLog(prog) ?? 'unknown'}`);
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this._program = prog;

    this._uResolution = gl.getUniformLocation(prog, 'u_resolution');
    this._uTex = gl.getUniformLocation(prog, 'u_tex');
    this._uUseTex = gl.getUniformLocation(prog, 'u_useTex');

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    if (!vao || !vbo) throw new Error('Failed to allocate WebGL2 buffers.');
    this._vao = vao;
    this._vbo = vbo;

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, this._buffer.byteLength, gl.DYNAMIC_DRAW);

    const stride = FLOATS_PER_VERTEX * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, 8);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, stride, 16);

    gl.enable(gl.BLEND);
    this.applyBlendMode('normal');
  }

  /** Attempts to create a `WebGL2Renderer` for `canvas`; returns `null` if WebGL2 is unavailable. */
  static tryCreate(canvas: HTMLCanvasElement, logicalWidth: number, logicalHeight: number): WebGL2Renderer | null {
    try {
      const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false }) as WebGL2RenderingContext | null;
      if (!gl || typeof gl.createProgram !== 'function') return null;
      return new WebGL2Renderer(gl, logicalWidth, logicalHeight);
    } catch {
      return null;
    }
  }

  private compileShader(type: number, source: string): WebGLShader {
    const shader = this._gl.createShader(type);
    if (!shader) throw new Error('Failed to create WebGL2 shader.');
    this._gl.shaderSource(shader, source);
    this._gl.compileShader(shader);
    if (!this._gl.getShaderParameter(shader, this._gl.COMPILE_STATUS)) {
      throw new Error(`WebGL2 shader error: ${this._gl.getShaderInfoLog(shader) ?? 'unknown'}`);
    }
    return shader;
  }

  resize(logicalWidth: number, logicalHeight: number) {
    this._width = logicalWidth;
    this._height = logicalHeight;
  }

  clear(color = '#000000') {
    const [r, g, b, a] = parseCssColorRgba(color, 1);
    this._gl.viewport(0, 0, this._gl.drawingBufferWidth, this._gl.drawingBufferHeight);
    this._gl.clearColor(r, g, b, a);
    this._gl.clear(this._gl.COLOR_BUFFER_BIT);
  }

  setBlendMode(mode: ViewportBlendMode) {
    if (mode !== this._currentBlend) {
      this.flush();
      this._currentBlend = mode;
      this.applyBlendMode(mode);
    }
  }

  private applyBlendMode(mode: ViewportBlendMode) {
    const gl = this._gl;
    if (mode === 'additive') {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    } else if (mode === 'multiply') {
      gl.blendFunc(gl.DST_COLOR, gl.ONE_MINUS_SRC_ALPHA);
    } else {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    }
  }

  drawRect(x: number, y: number, w: number, h: number, color: string, alpha = 1) {
    if (this._currentUseTex || this._quadCount >= this._maxQuads) {
      this.flush();
    }
    this._currentUseTex = false;
    this._currentTexture = null;
    const [r, g, b, a] = parseCssColorRgba(color, alpha);
    this.pushQuad(x, y, x + w, y + h, 0, 0, 0, 0, r, g, b, a);
  }

  drawImageQuad(
    source: TexImageSource & { width: number; height: number },
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
    alpha = 1,
    tint = '#ffffff'
  ) {
    const tex = this.getOrCreateTexture(source);
    if (!this._currentUseTex || this._currentTexture !== tex || this._quadCount >= this._maxQuads) {
      this.flush();
    }
    this._currentUseTex = true;
    this._currentTexture = tex;
    const iw = Math.max(1, source.width);
    const ih = Math.max(1, source.height);
    const u0 = sx / iw;
    const v0 = sy / ih;
    const u1 = (sx + sw) / iw;
    const v1 = (sy + sh) / ih;
    const [r, g, b, a] = parseCssColorRgba(tint, alpha);
    this.pushQuad(dx, dy, dx + dw, dy + dh, u0, v0, u1, v1, r, g, b, a);
  }

  uploadTexture(source: TexImageSource) {
    const tex = this.getOrCreateTexture(source);
    this._gl.bindTexture(this._gl.TEXTURE_2D, tex);
    this._gl.texImage2D(this._gl.TEXTURE_2D, 0, this._gl.RGBA, this._gl.RGBA, this._gl.UNSIGNED_BYTE, source);
  }

  private getOrCreateTexture(source: TexImageSource): WebGLTexture {
    let tex = this._textures.get(source as object);
    if (tex) return tex;
    const gl = this._gl;
    tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    this._textures.set(source as object, tex);
    return tex;
  }

  private pushQuad(
    x0: number, y0: number, x1: number, y1: number,
    u0: number, v0: number, u1: number, v1: number,
    r: number, g: number, b: number, a: number
  ) {
    let off = this._quadCount * VERTICES_PER_QUAD * FLOATS_PER_VERTEX;
    const buf = this._buffer;
    // Tri 1: TL, TR, BR
    buf[off++] = x0; buf[off++] = y0; buf[off++] = u0; buf[off++] = v0; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    buf[off++] = x1; buf[off++] = y0; buf[off++] = u1; buf[off++] = v0; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    buf[off++] = x1; buf[off++] = y1; buf[off++] = u1; buf[off++] = v1; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    // Tri 2: TL, BR, BL
    buf[off++] = x0; buf[off++] = y0; buf[off++] = u0; buf[off++] = v0; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    buf[off++] = x1; buf[off++] = y1; buf[off++] = u1; buf[off++] = v1; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    buf[off++] = x0; buf[off++] = y1; buf[off++] = u0; buf[off++] = v1; buf[off++] = r; buf[off++] = g; buf[off++] = b; buf[off++] = a;
    this._quadCount += 1;
  }

  flush() {
    if (this._quadCount === 0) return;
    const gl = this._gl;
    gl.useProgram(this._program);
    gl.uniform2f(this._uResolution, this._width, this._height);
    gl.uniform1f(this._uUseTex, this._currentUseTex ? 1.0 : 0.0);
    if (this._currentUseTex && this._currentTexture) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this._currentTexture);
      gl.uniform1i(this._uTex, 0);
    }
    gl.bindVertexArray(this._vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this._vbo);
    const count = this._quadCount * VERTICES_PER_QUAD;
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this._buffer.subarray(0, count * FLOATS_PER_VERTEX));
    gl.drawArrays(gl.TRIANGLES, 0, count);
    this._quadCount = 0;
  }

  /** Configures post-processing parameters (`vignette`, `glow`, `tint`) clamped to valid ranges. */
  setPostProcess(config: PostProcessConfig) {
    this._postProcess = {
      vignette: Math.min(1, Math.max(0, config.vignette ?? 0)),
      glow: Math.min(1, Math.max(0, config.glow ?? 0)),
      tint: config.tint ?? '#ffffff',
    };
  }

  /** Current resolved post-processing configuration. */
  get PostProcess(): Required<PostProcessConfig> {
    return { ...this._postProcess };
  }

  dispose() {
    const gl = this._gl;
    const textures = Array.from(this._textures.values());
    for (let i = 0; i < textures.length; i += 1) {
      gl.deleteTexture(textures[i]);
    }
    this._textures.clear();
    gl.deleteBuffer(this._vbo);
    gl.deleteVertexArray(this._vao);
    gl.deleteProgram(this._program);
  }
}
