import * as T from 'three'

// A painted cyclorama, shared by all three cameras. Seed the city so a cut
// or a saved frame always finds the same windows lit.
export function skyline(){
  const canvas=document.createElement('canvas')
  canvas.width=2400;canvas.height=800
  const c=canvas.getContext('2d')
  let seed=301
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const sky=c.createLinearGradient(0,0,0,610)
  for(const [at,col] of [[0,'#25215e'],[.3,'#7855ba'],[.51,'#ee77ab'],[.68,'#ff9976'],[.82,'#ffda92'],[1,'#f67478']])sky.addColorStop(at,col)
  rect(0,0,2400,800,sky)
  const halo=c.createRadialGradient(1200,373,48,1200,373,205)
  halo.addColorStop(0,'#fff791bb');halo.addColorStop(1,'#ff9c6000')
  rect(980,150,440,440,halo)
  c.fillStyle='#fffbd2';c.beginPath();c.arc(1200,373,53,0,2*Math.PI);c.fill()
  for(let i=0;i<90;i++){
    const x=random()*2400,y=80+random()*315,w=20+random()*180
    for(let n=0;n<6;n++){
      const a=x+random()*w*.65,b=y+random()*14
      rect(a,b,w*.45,2+random()*7,'#ffafae80')
      rect(a-10,b+6,w*.5,1.5,'#ffe4b2ab')
    }
  }
  for(let layer=0;layer<3;layer++){
    const face=['#c36491','#764882','#382e61'][layer]
    for(let x=0;x<2400;){
      const w=16+random()*42,y=412+layer*58+random()*110-Math.min(95,Math.abs(x-1200)*.32)
      rect(x,y,w,800-y,face)
      rect(x,y,w*.13,800-y,['#ed8389','#b36189','#68416e'][layer])
      if(random()>.5)rect(x+w*.4,y-16,2,16,face)
      for(let v=y+7;v<650;v+=11)for(let u=x+6;u<x+w-5;u+=8){
        if(random()>.66)rect(u,v,4,5,random()>.5?'#ffd991':'#fda2a3')
      }
      x+=w-1
    }
  }
  // Thin suspended lines frame the open sky.
  for(const x of [918,1475]){
    rect(x,124,8,540,'#352449')
    for(const y of [144,175]){
      rect(x-33,y,74,5,'#352449')
      for(const dx of [-24,24]){
        c.beginPath();c.moveTo(x+dx,y)
        c.quadraticCurveTo(x+dx+(x<1200?-290:290),y+150,x+dx+(x<1200?-570:570),y-70)
        c.lineWidth=2;c.strokeStyle='#442958';c.stroke()
      }
    }
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const geometry=new T.PlaneGeometry(24,8),material=new T.MeshBasicMaterial({map})
  const backdrop=new T.Mesh(geometry,material)
  backdrop.position.set(0,1.5,-4.5)
  return {
    attach(scene){scene.add(backdrop);return ()=>scene.remove(backdrop)},
    dispose(){map.dispose();geometry.dispose();material.dispose()}
  }
}

export function rooftop(box){
  const nodes=[
    box('terrace',[0,-.09,0],[18,.18,7],0x9a748a),
    box('rail',[0,1,-1.85],[18,.055,.07],0x312545),
    box('lower',[0,.18,-1.85],[18,.07,.07],0x312545)
  ]
  for(let i=-22;i<=22;i++)nodes.push(box('bar'+i,[(i+.5)*.34,.5,-1.85],[.025,1,.035],0x372848))
  return nodes
}
