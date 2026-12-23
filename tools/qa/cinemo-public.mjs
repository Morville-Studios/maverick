// Copy this test to the disposable Cinemo root alongside the original-* module snapshots.
import { review } from './studies/maverick13/browser.mjs'
import assert from 'node:assert/strict'
await review(async (page,load)=>{
  console.log(await page.evaluate(async()=>{
    const {createViewport,prepareGLB}=await import('/studies/maverick13/public.mjs')
    const view=createViewport(document.createElement('canvas'),{studio:true})
    const url='/assets/Maya.glb'
    const makeURL=URL.createObjectURL
    try {
      for(const mode of ['missing','fetch','parse']){
        const c=new AbortController()
        let decoding=false
        URL.createObjectURL=blob=>{
          const value=makeURL(blob)
          if(mode==='parse' && blob.type.startsWith('image/')){
            decoding=true
            c.abort()
          }
          return value
        }
        const load=prepareGLB(view,'Maya',url,{signal:c.signal,clips:mode==='missing'?['absent']:['walk']})
        if(mode==='fetch')c.abort()
        const err=await load.then(()=>null,e=>e)
        if(!err||decoding!==(mode==='parse')||(mode==='missing'?!/Missing clip/.test(err.message):err.name!=='AbortError'))
          throw Error(mode+' '+err)
        URL.createObjectURL=makeURL
        const lease=await prepareGLB(view,'Maya',url,{clips:['walk']})
        lease.release();lease.release()
      }
    } finally {URL.createObjectURL=makeURL;view.dispose()}
    return 'Maya GLB fetch, parse, clip failure, retry and repeated release passed'
  }))
  for(const name of ['Night Desk - Directed','Night Desk - Reaction']){
    await load('../samples/'+name+'/'+name)
    const result=await page.evaluate(async()=>{
      const {performanceAt,frame}=await import('/src/stage.ts')
      const old=await import('/src/original-stage.ts')
      const {cinematicViews}=await import('/src/cinema.ts')
      const original=await import('/src/original-cinema.ts')
      const {members}=await import('/src/people.ts')
      const {shotAt}=await import('/src/film.ts')
      const {mount}=await import('/src/viewport.ts')
      const f=project.Report
      const passers=members(f).filter(m=>m.crossing)
      let max=0, count=0,visible=0, append=0
      const compare=(model,m,t)=>{
        const sample=fn=>{
          const a=fn(model,t,true).actors.find(a=>a.id===m.id)
          return [...a.position,a.rotation[1],a.motions[0].seconds]
        }
        const a=sample(old.performanceAt),b=sample(performanceAt)
        max=Math.max(max,...a.map((v,i)=>Math.abs(v-b[i])))
        count++
      }
      for(const m of passers){
        for(let i=151;i>=0;i--)compare(f,m,i/24)
        const {start,end}=m.crossing
        for(const [x,z] of [[1,2],[0,0]]) {
          const actor={...m,clip:'run',crossing:{...m.crossing,to:m.x+x,depth:m.z+z}}
          const model={...f,cast:members(f).map(a=>a===m?actor:a)}
          for(const t of [end+1,end,(start+end)/2,start,start-.1])compare(model,m,t)
        }
      }
      if(passers.length!==2||!(max<1e-12))throw Error(JSON.stringify({count,max,passers:passers.length}))
      const renderer=await mount(canvas,{...f,cast:Object.values(project).flatMap(members)},{width:640,height:360})
      try{
        renderer.draw(f,0,f.shots[0])
        for(const m of passers){
          const t=(m.crossing.start+m.crossing.end)/2
          const shot=f.shots[shotAt(f,t)]
          const optics={...shot.optics,key:3,window:2,fill:1}
          const edit={...shot,optics,cinema:{...shot.cinema,practical:4,rim:1}}
          const sample=frame(f,t,edit)
          const panels=cinematicViews(sample,edit,false)
          const lamps=panels[0].lights.filter(l=>l.kind!=='point')
          if(lamps.map(l=>l.kind).join()!=='spot,area,sky'||!lamps[0].shadows)throw Error('lamp order or shadow')
          // A default target can render identically but change serialized shot state.
          for(const lamp of lamps.slice(0,2)){
            if(JSON.stringify(lamp.target)!=='[0,1,0]')throw Error('missing or changed '+lamp.kind+' target')
          }
          const snap=(data,panels)=>rig.bank.capture(data,panels,'beauty').rgba.slice()
          const first=snap(old.frame(f,t,edit),original.cinematicViews(sample,edit,false))
          const current=snap(sample,panels)
          if(!first.some((v,i)=>i%4!==3&&v)||first.some((v,i)=>v!==current[i]))throw Error('changed crossing or lights')
          const mixed=panels.map(p=>({...p,settings:{...p.settings,key:3,window:2,fill:1},lightMode:'append',lights:p.lights.filter(l=>l.kind==='point')}))
          const appended=snap(sample,mixed)
          append+=first.filter((v,i)=>v!==appended[i]).length
          visible++
        }
      } finally {renderer.dispose()}
      return {max,count,visible,append}
    })
    console.log(name,result)
    assert.equal(result.visible,2)
    assert.equal(result.append,0)
  }
})
