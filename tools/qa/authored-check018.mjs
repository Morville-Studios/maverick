// Serialised into one browser so reference and candidate use the same GPU.
export async function compareAuthored(inspect){
  const check=(value,label)=>{if(!value)throw Error(label)}
  const baseline=await import('/reference.js')
  const frames=[],hashes=[]
  const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),
    byte=>byte.toString(16).padStart(2,'0')).join('')
  for await(const frame of baseline.captures(inspect)){
    frames.push(frame)
    if(!inspect)hashes.push(await hash(frame.pixels.rgba))
  }
  if(inspect)return {office:frames[0].labels,cinema:frames[6].labels}
  const candidate=await import('/candidate.js')
  const totals={captures:0,pan:0,styles:{},maxRGB:0,changed:0,disabled:0,panRGB:0,
    subjectPixels:0,skin:0,hair:0,props:0,marked:0,retained:0,outline:0,measurements:0,transparency:0,alphaError:0}
  const idAt=(a,p)=>(a[p]<<16)|(a[p+1]<<8)|a[p+2]
  const error=(a,b,p)=>Math.max(Math.abs(a[p]-b[p]),Math.abs(a[p+1]-b[p+1]),Math.abs(a[p+2]-b[p+2]))
  let cursor=0
  for await(const frame of candidate.captures(false)){
    const before=frames[cursor++],a=before.pixels.rgba,b=frame.pixels.rgba
    check(before.scene===frame.scene&&before.look===frame.look&&a.length===b.length,'Fixture order')
    if(frame.scene==='pan'){
      for(let p=0;p<a.length;p+=4)totals.panRGB=Math.max(totals.panRGB,error(a,b,p))
      totals.pan++
      continue
    }
    const {width,height,look}=frame
    const mask=before.id.rgba,actual=frame.id.rgba
    const classes=new Map()
    for(const [key,name] of Object.entries(before.names)){
      if(!name)continue
      const kind=/amara.*bodySkin/.test(name)?'skin':/(coilMat|cropMat|browMat)/.test(name)?'hair':
        /(-phone|-keyboard|-screen|book\d|brass|lamp|player-marker)/.test(name)?'props':
        /(eyeBallMat|Buckle|Eyewear|Zip_pull|Knot|Eyelets|Cord_tips)/.test(name)?'detail':
        /CharacterNode/.test(name)?'actor':'set'
      classes.set(Number(key),kind)
    }
    const spans=new Map()
    let subjects=0,marked=0,retained=0
    for(let row=0;row<height;row++){
      // Include all projected pixels of every identified subject.
      let start=0,last=0
      for(let x=0;x<=width;x++){
        const p=(row*width+x)*4,id=x<width?idAt(mask,p):0
        if(last!==id){
          if(last&&x-start>(spans.get(last)?.width??0))spans.set(last,{start:(row*width+start)*4,width:x-start})
          start=x;last=id
        }
        if(x===width)continue
        if(frame.disabled)totals.disabled=Math.max(totals.disabled,error(frame.neutral.rgba,frame.disabled.rgba,p),
          error(before.disabled.rgba,frame.disabled.rgba,p),error(a,b,p))
        if(frame.transparent){
          const alpha=frame.transparent.rgba[p+3]
          if(alpha===0)totals.transparency++
          totals.alphaError=Math.max(totals.alphaError,Math.abs(alpha-before.transparent.rgba[p+3]))
        }
        const kind=classes.get(id)
        if(!kind)continue
        subjects++
        const rgb=error(a,b,p)
        totals.maxRGB=Math.max(totals.maxRGB,rgb)
        const same=id===idAt(actual,p)
        if(!same)totals.changed++
        if(['hair','skin','props'].includes(kind))totals[kind]++
        if(kind==='props'||kind==='detail'){
          marked++
          if(same&&rgb<=3)retained++
        }
      }
    }
    if(frame.clean){
      // Measure one horizontal centre span per marked subject. Count visibly
      // darkened boundary pixels relative to an identical draw with ink disabled.
      for(const [id,{start,width:span}] of spans){
        const kind=classes.get(id)
        if(span<30||!['skin','hair','actor','props'].includes(kind))continue
        const plain=frame.clean.rgba
        const dark=p=>(plain[p]+plain[p+1]+plain[p+2]-b[p]-b[p+1]-b[p+2])>96
        for(const step of [1,-1]){
          let count=0
          const first=step===1?start:start+(span-1)*4
          while(count<span&&dark(first+count*4*step))count++
          // Horizontal run length overestimates thickness along a diagonal
          // edge. Measure the nearest uninked interior pixel in two dimensions.
          let thickness=count
          for(let y=-count;y<=count;y++)for(let x=0;x<count;x++){
            const col=(first/4)%width+step*x
            if(col<0||col>=width)continue
            const index=first+4*(step*x+y*width)
            if(idAt(mask,index)===id&&!dark(index))thickness=Math.min(thickness,Math.hypot(x,y))
          }
          totals.outline=Math.max(totals.outline,thickness/span)
          totals.measurements++
        }
      }
    }
    check(subjects&&marked&&retained>=marked*.95,'Detail retention '+[frame.scene,width,frame.distance,look,subjects,marked,retained])
    totals.subjectPixels+=subjects;totals.marked+=marked;totals.retained+=retained
    totals.styles[look]=(totals.styles[look]??0)+1
    totals.captures++
  }
  return {...totals,reference:await hash(new TextEncoder().encode(hashes.join('\n'))),browser:navigator.userAgent}
}
