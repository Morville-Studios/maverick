// Shared opt-in UI. Hosts retain ownership of renderer resolution and shadows.
export function graphics({canvas, key, settings, onChange, mount=document.body}) {
  const defaults={filter:'pixelated', brightness:100, scale:1, shadows:true}
  const store='maverick.graphics.'+key
  const options={filter:['pixelated','auto'],brightness:[85,100,115],scale:[.65,.8,1],shadows:[true,false]}
  const labels={filter:'Pixel filtering',brightness:'Brightness',scale:'Render scale',shadows:'Shadows'}
  const values={...defaults}
  try{
    const saved=JSON.parse(localStorage.getItem(store))
    for(const k of settings)if(options[k].includes(saved?.[k]))values[k]=saved[k]
  }catch{}
  const dialog=document.createElement('dialog'),button=document.createElement('button')
  button.type='button';button.textContent='Graphics'
  button.style.cssText='position:fixed;right:12px;bottom:8px;z-index:10;background:#122936;color:white;border:1px solid #89b4b9;border-radius:8px;padding:7px;cursor:pointer'
  dialog.style.cssText='background:#122936;color:#fff;border:1px solid #89b4b9;padding:24px;border-radius:16px;font:16px system-ui'
  dialog.setAttribute('aria-label','Graphics settings')
  const controls=new Map()
  function apply(){
    if(settings.includes('filter'))canvas.style.imageRendering=values.filter
    canvas.style.filter=values.brightness===100?'':'brightness('+values.brightness+'%)'
    onChange?.({...values})
    for(const [k,control] of controls)control.selectedIndex=options[k].indexOf(values[k])
    try{localStorage.setItem(store,JSON.stringify(values))}catch{}
  }
  for(const k of settings){
    const row=document.createElement('label'),select=document.createElement('select')
    row.style.cssText='display:flex;gap:26px;justify-content:space-between;margin:12px'
    row.textContent=labels[k]
    for(const value of options[k]){
      const label=typeof value==='number'?Math.round(value*(k==='scale'?100:1))+'%':typeof value==='boolean'?(value?'On':'Off'):value
      select.add(new Option(label))
    }
    select.onchange=()=>{values[k]=options[k][select.selectedIndex];apply()}
    controls.set(k,select);row.append(select);dialog.append(row)
  }
  for(const [label,handler] of [['Reset',()=>{Object.assign(values,defaults);apply()}],['Done',()=>dialog.close()]]){
    const b=document.createElement('button')
    b.type='button';b.textContent=label;b.onclick=handler;b.style.margin='8px';dialog.append(b)
  }
  button.onclick=()=>dialog.showModal()
  dialog.onkeydown=e=>e.stopPropagation()
  dialog.onkeyup=e=>e.stopPropagation()
  dialog.onclose=()=>canvas.focus()
  mount.append(button,dialog)
  apply()
  return ()=>{dialog.remove();button.remove()}
}
