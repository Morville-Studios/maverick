// Run on the public viewport, including the same retained batch changing shaders.
export async function check(){
  const {createViewport}=await import('/dist/index.js')
  const canvas=document.createElement('canvas'),view=createViewport(canvas)
  const gl=canvas.getContext('webgl2')
  const width=96,height=48,rect={x:0,y:0,width,height}
  const source=document.createElement('canvas')
  source.width=3
  source.height=1
  const ctx=source.getContext('2d')
  ctx.fillStyle='rgba(255,0,0,.5)'
  ctx.fillRect(1,0,1,1)
  ctx.fillStyle='black'
  ctx.fillRect(2,0,1,1)
  const alpha={...rect,image:source,dynamic:true}
  const draw=(...items)=>view.render2D({width,height,items},0)
  let checks=0
  function expect(x,y,expected){
    const rgba=new Uint8Array(4)
    gl.readPixels(Math.floor(x*canvas.width/width),canvas.height-1-Math.floor(y*canvas.height/height),
      1,1,gl.RGBA,gl.UNSIGNED_BYTE,rgba)
    if(gl.getError()||expected.some((v,i)=>Math.abs(v-rgba[i])>2))
      throw Error('Mask at '+x+','+y+' expected '+expected+' got '+rgba)
    checks++
  }
  const black=[0,0,0],half=[128,128,128],white=[255,255,255]
  try{
    view.resize(width,height,1)
    const base=draw(rect)
    expect(16,24,white)
    const masked=draw({...rect,masks:[alpha]})
    expect(16,24,black)
    expect(48,24,half)
    expect(80,24,white)
    draw({...rect,masks:[{...alpha,inverted:true}]})
    expect(16,24,white)
    expect(48,24,half)
    expect(80,24,black)
    const parent={x:8,y:8,width:80,height:32}
    const hole={x:60,y:12,width:20,height:24,shape:'ellipse',inverted:true}
    const stack=[parent,hole,alpha]
    const nested={...rect,transform:[1,0,0,1,8,0],masks:stack}
    const sibling={x:0,y:0,width:12,height:12,color:0x00ff00}
    for(const scale of [1,2]){
      view.resize(width,height,scale)
      draw(nested,sibling)
      expect(70,24,black)
      expect(84,24,white)
      expect(90,24,black)
      expect(48,24,half)
      expect(4,4,[0,255,0])
    }
    ctx.fillRect(0,0,1,1)
    draw({...rect,masks:[{...alpha,x:32}]})
    expect(16,24,black)
    expect(48,24,white)
    expect(80,24,half)
    draw({...rect,masks:[{...alpha,x:32,inverted:true}]})
    expect(16,24,white)
    const plain=draw(rect)
    expect(16,24,white)
    if(plain.textures!==base.textures)throw Error('Retained mask texture')
    const reused=draw({...rect,masks:[alpha]})
    expect(48,24,half)
    if(reused.textures!==masked.textures)throw Error('Mask texture growth')
    return {checks,textures:[base.textures,masked.textures,plain.textures]}
  }finally{view.dispose()}
}
