// Diagnostic for R13-02/04/08/09. Keep this independent of the engine and
// character assets so the same WebGL operations can be tested on other GPUs.
export function check({normalized=false}={}){
  const gl=document.createElement('canvas').getContext('webgl2',{antialias:false})
  if(!gl)throw Error('WebGL2 required')
  const debug=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=debug&&gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
  const w=320,h=180,vertices=gl.createBuffer(),program=gl.createProgram()
  function shader(type,source){
    const s=gl.createShader(type)
    try{
      gl.shaderSource(s,source)
      gl.compileShader(s)
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(program,s)
    }finally{gl.deleteShader(s)}
  }
  function comparison(Type){
    const first=new Type(w*h*4),current=new Type(first.length)
    const result={comparisons:0,changed:0,peak:0}
    return {result,read(take,type){
      gl.readPixels(0,0,w,h,gl.RGBA,type,current)
      if(!take){
        first.set(current)
        if(!first.some((v,i)=>v!==first[i%4]))throw Error('Empty reference')
        return
      }
      result.comparisons++
      let delta=0
      for(let i=0;i<current.length;i++)if(first[i]!==current[i])
        delta=Math.max(delta,Math.abs(first[i]-current[i]))
      if(!Number.isFinite(delta))throw Error('Invalid pixel')
      if(delta)result.changed++
      result.peak=Math.max(result.peak,delta)
    }}
  }
  function measure(format,samples,resolveOnly=false){
    const half=format===gl.RGBA16F
    const fixed16=!half&&format!==gl.RGBA8
    const raw=comparison(half?Float32Array:fixed16?Uint16Array:Uint8Array)
    const bytes=normalized?comparison(Uint8Array):null
    const buffers=[],frames=[]
    function target(count,storage=format){
      const f=gl.createFramebuffer(),b=gl.createRenderbuffer()
      frames.push(f)
      buffers.push(b)
      gl.bindFramebuffer(gl.FRAMEBUFFER,f)
      gl.bindRenderbuffer(gl.RENDERBUFFER,b)
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER,count,storage,w,h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,b)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE||
        gl.getParameter(gl.SAMPLES)!==count)throw Error('Requested sample count unavailable')
      return f
    }
    try{
      const resolved=target(0),source=target(samples)
      const converted=bytes&&target(0,gl.RGBA8)
      for(let phase=0;phase<8;phase++){
        const data=new Float32Array(4800)
        for(let i=0;i<2400;i++){
          const a=phase*.31+Math.floor(i/3)*1.93,t=i%3*2*Math.PI/3
          data[2*i]=.09*Math.cos(t)+.34*Math.sin(a)
          data[2*i+1]=.09*Math.sin(t)+.34*Math.cos(a)
        }
        gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
        for(let take=0;take<128;take++){
          gl.bindFramebuffer(gl.FRAMEBUFFER,source)
          // Resolve the same multisample storage repeatedly to separate
          // draw-time changes from the final blit and CPU readback.
          if(!resolveOnly||take===0){
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.drawArrays(gl.TRIANGLES,0,2400)
          }
          gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,resolved)
          gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER,resolved)
          raw.read(take,half?gl.FLOAT:fixed16?gl.UNSIGNED_SHORT:gl.UNSIGNED_BYTE)
          // Convert this exact resolve, without submitting another draw.
          if(bytes){
            gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,converted)
            gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST)
            gl.bindFramebuffer(gl.READ_FRAMEBUFFER,converted)
            bytes.read(take,gl.UNSIGNED_BYTE)
          }
        }
      }
      if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Invalid WebGL run')
      return {format:half?'RGBA16F':fixed16?'RGBA16':'RGBA8',samples,resolveOnly,
        ...raw.result,...(bytes?{converted:bytes.result}:{})}
    }finally{
      for(const f of frames)gl.deleteFramebuffer(f)
      for(const b of buffers)gl.deleteRenderbuffer(b)
    }
  }
  try{
    if(!normalized&&!gl.getExtension('EXT_color_buffer_float'))throw Error('Half float target unavailable')
    shader(gl.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}')
    shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;out vec4 c;void main(){c=vec4(.31,.54,.67,.23);}')
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
    gl.viewport(0,0,w,h)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.clearColor(.02,.02,.067,1)
    if(normalized){
      const ext=gl.getExtension('EXT_texture_norm16')
      if(!ext)throw Error('EXT_texture_norm16 unavailable')
      const format=ext.RGBA16_EXT
      return {gpu,results:[measure(gl.RGBA8,4),measure(format,4),measure(format,4,true),
        measure(format,0),measure(gl.RGBA8,4)]}
    }
    return {gpu,results:[
      measure(gl.RGBA8,4),measure(gl.RGBA16F,4),
      measure(gl.RGBA16F,4,true),measure(gl.RGBA8,4,true),
      measure(gl.RGBA16F,0),measure(gl.RGBA8,0)
    ]}
  }finally{
    gl.deleteBuffer(vertices)
    gl.deleteProgram(program)
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
