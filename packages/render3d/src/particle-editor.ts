import {particlePresets3D,particleSettings3D,type ParticleOptions3D} from './particles.js'

/** Embed in an inspector. The host owns persistence, history and preview. */
export function mountParticleEditor3D(host:HTMLElement,input:ParticleOptions3D,commit:(next:ParticleOptions3D)=>void){
  const doc=host.ownerDocument
  const panel=doc.createElement('fieldset')
  let settings=particleSettings3D(input)
  function draw(){
    panel.replaceChildren()
    const legend=doc.createElement('legend')
    legend.textContent='Particle effect'
    panel.append(legend)
    function field(title:string,control:HTMLInputElement|HTMLSelectElement,next:()=>ParticleOptions3D){
      const label=doc.createElement('label')
      control.setAttribute('aria-label',title)
      label.append(title,control)
      panel.append(label)
      control.onchange=()=>{
        try{
          const candidate=particleSettings3D(next())
          commit(structuredClone(candidate))
          settings=candidate
          draw()
          panel.querySelector<HTMLElement>('[aria-label="'+title+'"]')?.focus({preventScroll:true})
        }catch(e){
          control.setCustomValidity(e instanceof Error?e.message:String(e))
          control.reportValidity()
        }
      }
      control.oninput=()=>control.setCustomValidity('')
    }
    const presets=doc.createElement('select')
    for(const preset of particlePresets3D){
      const option=doc.createElement('option')
      option.value=preset
      option.textContent=preset[0].toUpperCase()+preset.slice(1)
      presets.append(option)
    }
    presets.value=settings.preset
    field('Effect',presets,()=>{
      const preset=particlePresets3D[presets.selectedIndex]
      return {preset,position:settings.position,seed:settings.seed}
    })
    const descriptions={
      count:'Particles',lifetime:'Lifetime (s)',size:'Size (m)',radius:'Spread (m)',speed:'Speed',
      height:'Height (m)',gravity:'Gravity',jets:'Jets',seed:'Seed'
    }
    const {preset:p}=settings
    for(const [key,title] of Object.entries(descriptions)){
      if(key==='jets'&&!['fountain','ripple'].includes(p))continue
      if(key==='seed'&&['fountain','ripple'].includes(p))continue
      if(key==='height'&&!['fountain','rain','snow','wind','petals'].includes(p))continue
      if(key==='gravity'&&!['fountain','fireworks','sparks','explosion'].includes(p))continue
      if(key==='speed'&&['rain','fountain','ripple'].includes(p))continue
      const item=doc.createElement('input')
      item.type='number'
      item.step=['count','jets','seed'].includes(key)?'1':'any'
      item.value=String(settings[key as keyof typeof descriptions])
      field(title,item,()=>({...settings,[key]:item.valueAsNumber}))
    }
    for(const key of ['position','wind'] as const){
      for(const [i,axis] of ['X','Y','Z'].entries()){
        const item=doc.createElement('input')
        item.type='number';item.step='any';item.value=String(settings[key][i])
        field((key==='wind'?'Wind ':'Position ')+axis,item,()=>{
          const vector=[...settings[key]]
          vector[i]=item.valueAsNumber
          return {...settings,[key]:vector}
        })
      }
    }
    for(const key of ['color','endColor'] as const){
      const item=doc.createElement('input')
      item.type='color';item.value='#'+settings[key].toString(16).padStart(6,'0')
      field(key==='color'?'Start color':'End color',item,()=>({...settings,[key]:parseInt(item.value.slice(1),16)}))
    }
    const loop=doc.createElement('input')
    loop.type='checkbox';loop.checked=settings.loop
    field('Continuous',loop,()=>({...settings,loop:loop.checked}))
  }
  draw()
  host.append(panel)
  return {dispose(){panel.remove()}}
}
