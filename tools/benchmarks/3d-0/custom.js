// Trial reader for trusted, packed single-skin Avatarium GLBs only.
function multiply(out,a,b){
  for(let i=0;i<16;i+=4){
    for(let j=0;j<4;j++){
      out[i+j]=a[j]*b[i]+a[j+4]*b[i+1]+a[j+8]*b[i+2]+a[j+12]*b[i+3];
    }
  }
}

function compose(m,{rotation:[x,y,z,w],translation,scale:[a,b,c]}){
  m[0]=(1-2*(y*y+z*z))*a; m[1]=2*(x*y+w*z)*a; m[2]=2*(x*z-w*y)*a;
  m[4]=2*(x*y-w*z)*b; m[5]=(1-2*(x*x+z*z))*b; m[6]=2*(y*z+w*x)*b;
  m[8]=2*(x*z+w*y)*c; m[9]=2*(y*z-w*x)*c; m[10]=(1-2*(x*x+y*y))*c;
  m.set(translation,12); m[15]=1;
}

function sample({times,values,out,rotation},t){
  let low=0,high=times.length-1;
  while(high-low>1){
    const mid=(low+high)>>1;
    if(times[mid]>t)high=mid;else low=mid;
  }
  const f=Math.max(0,Math.min(1,(t-times[low])/(times[high]-times[low]||1)));
  let a=1-f,b=f;
  const i=low*out.length,j=high*out.length;
  if(rotation){
    let dot=0;
    for(let k=0;k<4;k++)dot+=values[i+k]*values[j+k];
    if(Math.abs(dot)<.99999){
      const angle=Math.acos(Math.abs(dot)),s=Math.sin(angle);
      a=Math.sin(a*angle)/s;
      b=Math.sin(b*angle)/s;
    }
    if(dot<0)b=-b;
  }
  for(let k=0;k<out.length;k++)out[k]=values[i+k]*a+values[j+k]*b;
}

export async function create(canvas,bytes,clip){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false});
  if(!gl)throw Error('WebGL2 unavailable');
  const size=new DataView(bytes).getUint32(12,true);
  const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
  function view(id){
    const v=g.bufferViews[id];
    if(v.byteStride)throw Error('Interleaved data');
    return new Uint8Array(bytes,28+size+(v.byteOffset||0),v.byteLength);
  }
  function data(id){
    const a=g.accessors[id],v=view(a.bufferView);
    const T={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    return new T(bytes,v.byteOffset+(a.byteOffset||0),a.count*({SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type]));
  }

  const skin=g.skins[0],count=skin.joints.length;
  const pose=g.nodes.map(n=>({
    translation:n.translation||[0,0,0],rotation:n.rotation||[0,0,0,1],scale:n.scale||[1,1,1],
    weights:new Float32Array(g.meshes[n.mesh]?.primitives[0].targets?.length||0),
    world:new Float32Array(16),local:new Float32Array(16)
  }));
  const order=[];
  function visit(i,parent){
    const node=pose[i];
    node.parent=parent;
    order.push(node);
    for(const child of g.nodes[i].children||[])visit(child,node);
  }
  for(const root of g.scenes[g.scene||0].nodes)visit(root,null);
  const palette=new Float32Array(count*16),bind=data(skin.inverseBindMatrices);
  const bones=skin.joints.map((joint,i)=>({
    world:pose[joint].world,out:palette.subarray(i*16,i*16+16),inverse:bind.subarray(i*16,i*16+16)
  }));
  const animation=g.animations.find(a=>a.name===clip);
  const tracks=animation.channels.map(({target,sampler})=>{
    const s=animation.samplers[sampler];
    const values=data(s.output),times=data(s.input),out=pose[target.node][target.path];
    if((s.interpolation||'LINEAR')!=='LINEAR'||values.length!==times.length*out.length)throw Error('Unsupported channel');
    return {values,times,out,rotation:target.path==='rotation'};
  });
  const duration=Math.max(...tracks.map(t=>t.times.at(-1)));
  const maxMorph=Math.max(1,...pose.map(n=>n.weights.length));
  const cleanup=[];
  function alloc(type){
    const handle=gl['create'+type]();
    cleanup.push(()=>gl['delete'+type](handle));
    return handle;
  }
  const program=alloc('Program');
  function shader(type,source){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  shader(gl.VERTEX_SHADER,`#version 300 es
  layout(location=0) in vec3 p;
  layout(location=1) in vec3 n;
  layout(location=2) in vec2 uv;
  layout(location=3) in vec4 j;
  layout(location=4) in vec4 w;
  uniform mat4 bones[${count}];
  uniform float aspect;
  uniform highp sampler2DArray morphs;
  uniform float weights[${maxMorph}];
  uniform int num;
  out vec2 tex;
  out vec3 normal;
  void main(){
    mat4 skin=bones[int(j.x)]*w.x+bones[int(j.y)]*w.y+bones[int(j.z)]*w.z+bones[int(j.w)]*w.w;
    vec3 v=p;
    for(int i=0;i<num;i++)if(weights[i]!=0.)v+=weights[i]*texelFetch(morphs,ivec3(gl_VertexID%256,gl_VertexID/256,i),0).xyz;
    vec3 q=(skin*vec4(v,1.)).xyz-vec3(0.,.95,4.05);
    float f=1./tan(radians(16.));
    gl_Position=vec4(f*q.x/aspect,f*q.y,(-50.05*q.z-5.)/49.95,-q.z);
    normal=mat3(skin)*n;
    tex=uv;
  }`);
  shader(gl.FRAGMENT_SHADER,`#version 300 es
  precision highp float;
  uniform vec4 factor;
  uniform sampler2D albedo;
  uniform float cutoff;
  in vec3 normal;
  in vec2 tex;
  out vec4 color;
  void main(){
    vec4 c=texture(albedo,tex)*factor;
    if(c.a<cutoff)discard;
    vec3 rgb=c.rgb*(.38+.82*max(dot(normalize(normal),normalize(vec3(.4,.8,1.))),0.));
    color=vec4(mix(1.055*pow(rgb,vec3(1./2.4))-.055,12.92*rgb,lessThan(rgb,vec3(.0031308))),1.);
  }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u=Object.fromEntries(['bones','aspect','weights','num','factor','cutoff','morphs'].map(k=>[k,gl.getUniformLocation(program,k)]));
  gl.uniform1i(u.morphs,1);
  const textures=await Promise.all(g.images.map(async img=>{
    const bitmap=await createImageBitmap(new Blob([view(img.bufferView)],{type:img.mimeType}),{colorSpaceConversion:'none'});
    const texture=alloc('Texture');
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    bitmap.close();
    return texture;
  }));
  const white=alloc('Texture');
  gl.bindTexture(gl.TEXTURE_2D,white);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
  const parts=[];
  function buffer(target,id){
    gl.bindBuffer(target,alloc('Buffer'));
    gl.bufferData(target,data(id),gl.STATIC_DRAW);
  }
  g.nodes.forEach((node,index)=>{
    if(node.mesh===undefined)return;
    for(const p of g.meshes[node.mesh].primitives){
      const vao=alloc('VertexArray');
      gl.bindVertexArray(vao);
      ['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0'].forEach((key,i)=>{
        const id=p.attributes[key];
        if(id===undefined)return;
        buffer(gl.ARRAY_BUFFER,id);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i,[3,3,2,4,4][i],g.accessors[id].componentType,false,0,0);
      });
      buffer(gl.ELEMENT_ARRAY_BUFFER,p.indices);
      const mat=g.materials[p.material],pbr=mat.pbrMetallicRoughness;
      const albedo=pbr.baseColorTexture?textures[g.textures[pbr.baseColorTexture.index].source]:white;
      const morph=alloc('Texture'),target=gl.TEXTURE_2D_ARRAY;
      gl.bindTexture(target,morph);
      const depth=p.targets?.length||1;
      const rows=p.targets?Math.ceil(g.accessors[p.attributes.POSITION].count/256):1;
      const deltas=new Float32Array(depth*rows*256*3);
      p.targets?.forEach((t,i)=>deltas.set(data(t.POSITION),i*rows*256*3));
      gl.texImage3D(target,0,gl.RGB32F,256,rows,depth,0,gl.RGB,gl.FLOAT,deltas);
      gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      parts.push({vao,albedo,morph,weights:pose[index].weights,indices:g.accessors[p.indices],
        factor:pbr.baseColorFactor||[1,1,1,1],cutoff:mat.alphaMode==='MASK'?mat.alphaCutoff??.5:0});
    }
  });
  gl.clearColor(32/255,39/255,51/255,1);
  gl.enable(gl.DEPTH_TEST);
  return {
    draw(t){
      for(const track of tracks)sample(track,t%duration);
      for(const n of order){
        compose(n.local,n);
        if(n.parent)multiply(n.world,n.parent.world,n.local);
        else n.world.set(n.local);
      }
      for(const b of bones)multiply(b.out,b.world,b.inverse);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(u.aspect,canvas.width/canvas.height);
      gl.uniformMatrix4fv(u.bones,false,palette);
      for(const p of parts){
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,p.albedo);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY,p.morph);
        gl.uniform1i(u.num,p.weights.length);
        if(p.weights.length)gl.uniform1fv(u.weights,p.weights);
        gl.uniform4fv(u.factor,p.factor);
        gl.uniform1f(u.cutoff,p.cutoff);
        gl.bindVertexArray(p.vao);
        gl.drawElements(gl.TRIANGLES,p.indices.count,p.indices.componentType,0);
      }
    },
    joints(){
      return Object.fromEntries(skin.joints.map(i=>[g.nodes[i].name,Array.from(pose[i].world.slice(12,15))]));
    },
    dispose(){
      gl.useProgram(null);
      gl.bindVertexArray(null);
      gl.activeTexture(gl.TEXTURE0);
      while(cleanup.length)cleanup.pop()();
    }
  };
}
