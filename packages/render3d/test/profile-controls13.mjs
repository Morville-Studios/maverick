// Optional review harness. The host supplies authorized read-only frames,
// mesh labels and authored animation samples. No project or asset writes.
export async function check({bank,view,who,sample,info,kind,partial,coverage:single,filterCheck=true,offline}){
  const width=1920,height=1080
  const ok=(value,msg)=>{if(!value)throw Error(msg)}
  const difference=(a,b)=>{
    let count=0,max=0,outliers=0
    for(let i=0;i<a.length;i++){
      const d=Math.abs(a[i]-b[i])
      if(d)count++
      if(d>32)outliers++
      max=Math.max(max,d)
    }
    return {count,max,outliers}
  }
  function crop(pixels,x,y,w,h){
    const a=new Uint8Array(w*h*4)
    for(let i=0;i<h;i++){
      const from=((y+i)*width+x)*4
      a.set(pixels.subarray(from,from+w*4),i*w*4)
    }
    return a
  }
  const render=async({data,panels})=>{
    const image=offline?await offline.capture(data,panels):bank.capture(data,panels,'beauty',{capture:true})
    ok(image.width===width&&image.height===height,'wrong capture resolution')
    return image.rgba
  }
  if(kind==='Hair'){
    const profile=who.hairPortrait
    const opacity=Uint8Array.from(atob(profile.coverage),c=>c.charCodeAt(0))
    ok(opacity.every((b,i)=>i%4!==1||b===255),'solid control')
    if(single)partial=single
    if(partial){
      const original=Uint8Array.from(atob(partial),c=>c.charCodeAt(0))
      ok(original.length===opacity.length&&original.every((v,i)=>i%4===1||v===opacity[i])&&
        original.some((v,i)=>i%4===1&&v<255),'partial map channels')
    }
    const result={}
    for(const coverage of single?[single]:partial?[profile.coverage,partial]:[profile.coverage]){
      const key=coverage===profile.coverage?'solid':'partial'
      who.hairPortrait={...profile,coverage}
      const seen=new Map(),repeats=[]
      let previous
      for(const t of [0,1/24,1.3,7.4,1.3,7.4,1.3,1.3,0,1/24]){
        const picture=sample(t,false)
        if(previous!==undefined&&Math.abs(t-previous-1/24)>1e-6)bank.resetHistory()
        previous=t
        const pixels=crop(await render(picture),1210,118,480,576)
        if(seen.has(t))repeats.push({t,...difference(seen.get(t),pixels)})
        else seen.set(t,pixels)
      }
      const outliers=difference(seen.get(0),seen.get(1/24)).outliers
      const hashes=await Promise.all([...seen.values()].map(async data=>Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",data)),b=>b.toString(16).padStart(2,"0")).join("")))
      result[key]={outliers,repeats,hashes}
      if(filterCheck){
        const reduced=new Map(),errors=[]
        view.resize(width/2,height/2,1)
        try{
          for(const filter of [0,0,1,1,0,1,0,1]){
            const picture=sample(1.3,false),portrait=picture.actor.portrait
            const slot=profile.material
            const surface={...portrait.materials[slot],coverageFilter:filter,specularFilter:filter}
            picture.actor.portrait={...portrait,materials:{...portrait.materials,[slot]:surface}}
            bank.resetHistory()
            const data=(offline?await offline.capture(picture.data,picture.panels):bank.capture(picture.data,picture.panels)).rgba
            if(!reduced.has(filter))reduced.set(filter,data.slice())
            else errors.push(difference(reduced.get(filter),data).count)
          }
          result[key].reduced={errors,changed:difference(reduced.get(0),reduced.get(1)).count}
        }finally{view.resize(width,height,1)}
      }
    }
    for(const [key,variant] of Object.entries(result)){
      ok(variant.repeats.length===6,'Expected six repeats for '+key)
      for(const {t,count,max} of variant.repeats)
        ok(!count,'hair repeat mismatch '+key+' at '+t+' channels '+count+' max '+max)
      if(filterCheck)ok(variant.reduced.errors.every(n=>n===0),'filter state leaked '+key+' '+variant.reduced.errors)
    }
    return result
  }
  if(kind==='Arms'){
    const settings={role:'skin',scattering:.46,thickness:.38}
    const profiles={source:null,initial:settings,gloss:{...settings,gloss:.018},
      roughness:{...settings,layers:[{roughness:.76,strength:.72}]},
      scatter:{...settings,scattering:.64},relit:settings}
    const rows={},original=new Map(),hair=new Map()
    async function sentinel(){
      const camera={kind:'perspective',position:[0,0,3],target:[0,0,0],fov:.8}
      bank.resetHistory()
      const data={camera,ambient:1,nodes:[
        {id:'control',shape:'box',position:[0,0,0],scale:[1,1,1],color:0x873f22}
      ]}
      return (await render({data,panels:[{...camera,id:'control',rect:[0,0,1,1]}]})).slice()
    }
    const control=await sentinel()
    profiles.removed=null
    for(const [name,skin] of Object.entries(profiles)){
      const seen=new Map()
      rows[name]=[]
      for(const t of [1.3,7.4,17.71,7.4,1.3,17.71]){
        const picture=sample(t,name==='relit')
        const materials={...picture.actor.portrait.materials}
        const slot=who.skinPortrait.material
        if(skin)materials[slot]=skin
        else delete materials[slot]
        picture.actor.portrait={...picture.actor.portrait,materials}
        bank.resetHistory()
        const pixels=crop(await render(picture),970,80,880,1000)
        if(name==='source'&&!original.has(t)){
          original.set(t,pixels)
          // For offline beauty, supply a second single-sample bank with the same assets.
          // An edge pixel can contain both skin and hair. Check every covered sample.
          const offsets=offline?[[-.125,.375],[.375,.125],[-.375,-.125],[.125,-.375]]:[null]
          const covered=new Uint8Array(pixels.length/4).fill(1)
          for(const offset of offsets){
            const panels=offset?picture.panels.map(panel=>{
              const [x,y]=panel.jitter??[0,0]
              return {...panel,jitter:[x+offset[0],y+offset[1]]}
            }):picture.panels
            const ids=bank.capture(picture.data,panels,'id')
            const labels=Object.keys(ids.labels).filter(k=>ids.labels[k].endsWith("_"+who.hairPortrait.material)).map(Number)
            const mask=crop(ids.rgba,970,80,880,1000)
            for(let p=0;p<covered.length;p++){
              const i=4*p
              if(!labels.includes((mask[i]<<16)|(mask[i+1]<<8)|mask[i+2]))covered[p]=0
            }
          }
          const interior=[]
          for(let p=0;p<covered.length;p++){
            if(!covered[p])continue
            if(offline||(p%880&&p%880!==879&&covered[p-1]&&covered[p+1]&&covered[p-880]&&covered[p+880]))
              interior.push(4*p)
          }
          ok(interior.length>100,'Missing hair mask at '+t)
          hair.set(t,interior)
        }
        if(name!=='relit'){
          const base=original.get(t)
          let changed=0,max=0
          for(const i of hair.get(t))for(let c=0;c<4;c++){
            const delta=Math.abs(pixels[i+c]-base[i+c])
            if(delta)changed++
            max=Math.max(max,delta)
          }
          ok(!changed,'Hair changed '+name+' '+t+' channels '+changed+' max '+max)
        }
        if(name==='removed'){
          const {count,max}=difference(original.get(t),pixels)
          ok(!count,'residual skin at '+t+' channels '+count+' max '+max)
        }
        if(seen.has(t)){
          rows[name].find(r=>r.t===t).repeat=difference(seen.get(t),pixels)
          continue
        }
        seen.set(t,pixels)
        const values=new Uint8Array(pixels.length/4)
        for(let i=0;i<values.length;i++){
          const p=i*4
          values[i]=Math.round(.2126*pixels[p]+.7152*pixels[p+1]+.0722*pixels[p+2])
        }
        values.sort()
        rows[name].push({t,hairPixels:hair.get(t).length,p50:values[values.length/2],p95:values[Math.floor(values.length*.95)],
          p99:values[Math.floor(values.length*.99)]})
      }
      ok(!difference(control,await sentinel()).count,'Second scene changed after '+name)
    }
    for(const series of Object.values(rows))
      ok(series.every(row=>row.repeat.count===0),'unstable skin comparison')
    return rows
  }
  const result={},seen=new Map()
  for(const t of [19.625,24,24-1/24,19.625,19.625-1/24,19.625,24-1/24,24]){
    const picture=sample(t,true)
    bank.resetHistory()
    const pixels=crop(await render(picture),970,80,880,1000)
    if(![19.625,24].includes(t))continue
    const pose=view.readPose(who.id),morphs=view.readMorphs?.(who.id)
    const meshes=info.meshes.map((m,i)=>view.readGeometry(who.id,i))
    const channels=morphs?.filter(r=>r.conflict).length
    ok(!channels,'conflicting morph writers')
    const current={pixels,pose,meshes}
    if(!seen.has(t)){
      seen.set(t,current)
      result[t]={motion:picture.actor.motion??picture.actor.motions??picture.actor.blend,
        joints:pose.joints.length,channels,meshes:meshes.length,
        attachments:picture.data.links?.length??0,repeats:[]}
      continue
    }
    const old=seen.get(t)
    let max=0
    function compare(a,b){
      ok(a.length===b.length,'length mismatch')
      for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]))
    }
    compare(pose.worldMatrices,old.pose.worldMatrices)
    for(const [i,m] of meshes.entries()){
      compare(m.weights,old.meshes[i].weights)
      compare(m.positions,old.meshes[i].positions)
    }
    const delta=difference(old.pixels,pixels)
    ok(max<=2e-6&&!delta.count,'fitted playback mismatch')
    result[t].repeats.push({max,...delta})
  }
  return result
}
