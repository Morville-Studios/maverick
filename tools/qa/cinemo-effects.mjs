// Run from a disposable Cinemo project with its studies/maverick13 fixtures.
import { review } from './studies/maverick13/browser.mjs'
await review(async(page,load)=>{
  for(const [name,t] of [['The Last Bell - Aftermath',17.25],['The Last Bell',13.125],['Last Stand',44.92]]) {
    await load(name)
    console.log(name,await page.evaluate(async t=>{
      const {createCameraBank,ParticleEmitter3D}=await import('/studies/maverick13/public.mjs')
      const {mount}=await import('/src/viewport.ts')
      const {shotAt}=await import('/src/film.ts')
      const {members}=await import('/src/people.ts')
      const shot=film.shots[shotAt(film,t)]
      const renderer=await mount(canvas,{...film,cast:Object.values(project).flatMap(members)},{width:640,height:360})
      let bank, emitters=[]
      try {
        renderer.draw(film,t,shot)
        const actor=rig.sampleFrame(film,t,shot).actors.find(a=>a.castShadow!==false).id
        const names=Object.keys(rig.view.joints(actor))
        const joint=names.find(k=>/middle_1_r|hand_r|RightHand/i.test(k))??names[0]
        const other=names.find(k=>/middle_1_l|hand_l|LeftHand/i.test(k))??names.find(k=>k!==joint)
        const attachments=[{node:'held-a',actor,joint},{node:'held-b',actor,joint:other,offset:[.1,.2,.3]}]
        rig.bank.dispose()
        let roots
        bank=createCameraBank(rig.view,scene=>{roots=scene.children})
        const check=(ok,why)=>{if(!ok)throw Error(why)}
        let max=0
        const points=[]
        for(const at of [t,t+.06,t]){
          const data=rig.sampleFrame(film,at,shot)
          const props=attachments.map(({node})=>({id:node,shape:'group'}))
          const frame={...data,nodes:[...props,...data.nodes]}
          bank.render(frame,rig.panels(data,shot),{attachments})
          const origins=attachments.map(({node,joint,offset=[0,0,0]})=>{
            const point=rig.view.joints(actor)[joint]
            const pos=roots.find(o=>o.userData.frameNodeId===node).position.toArray()
            max=Math.max(max,Math.hypot(...point.map((n,i)=>n+offset[i]-pos[i])))
            return pos
          })
          points.push(origins)
        }
        check(JSON.stringify(points[0])===JSON.stringify(points[2]),'seek joints')
        check(JSON.stringify(points[0])!==JSON.stringify(points[1]),'stationary test joints')
        const effect={...shot.effect,loop:false}
        const starts=[shot.start,shot.start+.01]
        const snap=(e,at,point)=>{
          e.update(at,point)
          return Array.from({length:e.activeCount},(_,i)=>e.sampleAt(i))
        }
        emitters=starts.map((start,i)=>{
          const e=new ParticleEmitter3D(effect,'fx'+i).attach(rig.view)
          e.restart(start)
          return e
        })
        for(const [i,e] of emitters.entries()){
          const start=starts[i],origin=points[0][i]
          const sample=snap(e,t,origin)
          check(sample.length>0,'empty effect')
          const fixed=snap(e,t,effect.position)
          fixed.forEach(({position},j)=>{
            const d=position.map((v,k)=>v+origin[k]-effect.position[k]-sample[j].position[k])
            max=Math.max(max,Math.hypot(...d))
          })
          const fresh=new ParticleEmitter3D(effect)
          fresh.restart(start)
          check(JSON.stringify(sample)===JSON.stringify(snap(fresh,t,origin)),'fresh')
          fresh.dispose()
          snap(e,t+.06,points[1][i])
          check(JSON.stringify(sample)===JSON.stringify(snap(e,t,origin)),'reverse')
          e.restart(start)
          check(JSON.stringify(sample)===JSON.stringify(snap(e,t,origin)),'restart')
          for(const dt of [1,3])check(!snap(e,start+e.settings.lifetime+dt,origin).length,'expiry')
        }
        check(max<1e-6,'origin '+max)
        return {max,actor,joint,other,seed:effect.seed}
      } finally {for(const e of emitters)e.dispose();bank?.dispose();renderer.dispose()}
    },t))
  }
})
