import {mountViewport} from '@morvillestudios/maverick/render3d'
import {roomDisplay,mountParticleEditor3D,duplicateRoomObject,assetHash,castEntry,createRoomSimulation,starterRoom,validateRoom} from '@morvillestudios/maverick/production'
import {roomInput} from '../../src/game/RoomBehavior.ts'

const $=id=>document.getElementById(id)
const view=mountViewport($('stage'),{studio:true})
const display=roomDisplay(view)
let room,revision,simulation,selected='',running=false,last,elapsed=0,busy=false,dirty=false
const history=[],future=[],keys=new Set(),loaded=new Map()
function status(text,error=false){$('status').textContent=text;$('status').dataset.error=String(error)}
async function post(data,path='room'){
  const r=await fetch('/__maverick/ide/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Maverick-IDE':'1'},body:JSON.stringify(data)})
  if(!r.ok)throw Error((await r.json()).error)
  return path==='export'?r.blob():r.json()
}
function lock(){
  for(const id of ['undo','redo','files','group','box','sphere','open','export','save'])$(id).disabled=busy||running
  $('undo').disabled||=!history.length
  $('redo').disabled||=!future.length
  $('land').inert=busy||running
  $('fields').inert=busy||running
  $('play').disabled=$('step').disabled=$('stop').disabled=busy||!simulation
}
async function action(fn){
  if(busy)return
  busy=true;lock()
  try{await fn()}catch(e){status(e.message,true)}finally{busy=false;lock()}
}
function draw(){
  if(!simulation)return
  const start=performance.now()
  const stats=display.draw(simulation.frame(),room.shading,room.particles,simulation.tick/60)
  $('metrics').textContent='Tick '+simulation.tick+' · '+stats.draws+' draws · '+stats.triangles+' triangles · '+(performance.now()-start).toFixed(2)+' ms draw call · '+room.actors.length+' actors'
}
function reset(){
  running=false;elapsed=0;last=undefined;keys.clear()
  $('play').textContent='Play'
  simulation=createRoomSimulation(room,roomInput)
  draw();lock()
}
function commit(next,choice=selected){
  validateRoom(next)
  createRoomSimulation(next)
  const previous=room
  room=next
  try{reset()}catch(error){room=previous;reset();throw error}
  selected=choice;dirty=true
  history.push(previous)
  if(history.length>64)history.shift()
  future.length=0
  inspect();status('Unsaved changes')
}
function edit(change){
  const copy=structuredClone(room)
  try{change(copy);commit(copy)}catch(e){inspect();status(e.message,true)}
}
function button(parent,label,fn){
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;parent.append(b)
  return b
}
function field(label,value,change,options){
  const l=document.createElement('label')
  l.textContent=label
  const el=document.createElement(options?'select':'input')
  if(options)for(const v of options)el.add(new Option(v||'None',v))
  else if(typeof value==='number'){el.type='number';el.step='any'}
  else if(typeof value==='boolean')el.type='checkbox'
  if(el.type==='checkbox')el.checked=value
  else el.value=Array.isArray(value)?value.join(', '):value
  el.onchange=()=>edit(copy=>{
    const v=el.type==='checkbox'?el.checked:el.type==='number'?el.valueAsNumber:
      Array.isArray(value)?el.value.split(',').map(Number):el.value
    change(copy,v)
  })
  l.append(el);$('fields').append(l)
}
const deckOf=t=>t.deck??(t.bridge?1:0)
$('deck').onchange=()=>{
  if($('brush').value==='Bridge')$('brush').value='Steps'
  $('elevation').value=Number($('deck').value)*21/10||.3
  landscape()
}
$('brush').onchange=()=>{
  if($('brush').value==='Bridge'){
    $('deck').value='1'
    if(!($('elevation').valueAsNumber>=2))$('elevation').value='2.1'
    landscape()
  }
}
function landscape(){
  const grid=$('terrain'),[a,b,c,d]=room.bounds
  grid.replaceChildren()
  $('help').textContent=room.landscape?.length?'WASD grid travel · Shift run':'WASD move · Shift run · Space jump'
  const left=Math.ceil(a+.5),top=Math.ceil(b+.5)
  if((c-a)*(d-b)>4096||room.bounds.some(v=>Math.abs(v)>1e7)){grid.textContent='Reduce navigation bounds to 4096 square metres to paint.';return}
  const width=Math.floor(c-.5)-left+1
  if(width<=0)return
  grid.style.gridTemplateColumns='repeat('+width+',1fr)'
  const deck=Number($('deck').value)
  const tiles=new Map()
  for(const tile of room.landscape??[]){
    const key=tile.x+','+tile.z
    if(!tiles.has(key))tiles.set(key,[])
    tiles.get(key).push(tile)
  }
  for(let z=top;z<=d-.5;z++)for(let x=left;x<=c-.5;x++){
    const column=tiles.get(x+','+z)??[]
    const tile=column.find(t=>deckOf(t)===deck)
    const label=tile?.bridge?'B':tile?.riseX?(tile.riseX>0?'→':'←'):
      tile?.riseZ?(tile.riseZ>0?'↓':'↑'):tile?.y??(column.length?'○':'·')
    const cell=button(grid,label,()=>edit(r=>{
      const brush=$('brush').value
      r.landscape=(r.landscape??[]).filter(t=>t.x!==x||t.z!==z||deckOf(t)!==deck)
      if(brush!=='Erase')r.landscape.push({x,z,y:$('elevation').valueAsNumber,deck,
        color:parseInt($('ground').value.slice(1),16),bridge:brush==='Bridge',
        riseX:brush==='Ramp east' ? .4 : brush==='Ramp west' ? -.4 : 0,
        riseZ:brush==='Ramp south' ? .4 : brush==='Ramp north' ? -.4 : 0})
    }))
    cell.title='X '+x+', Z '+z+' · Editing deck '+deck+
      column.map(t=>' · Deck '+deckOf(t)+' at '+t.y+' m').join('')
    cell.setAttribute('aria-label',cell.title)
    if(tile)cell.style.background='#276257'
  }
}
function staircase(){
  return Array.from({length:8},(_,i)=>({x:i-3,z:3,y:Math.min(i+1,7)*3/10,bridge:i===7}))
}
$('stairs').onclick=()=>edit(r=>{
  $('deck').value='1'
  $('elevation').value='2.1'
  r.landscape=[...(r.landscape??[]).filter(t=>t.z!==3||t.x< -3||t.x>4),...staircase()]
})
$('crossing').onclick=()=>edit(r=>{
  const gold=0xe6ac51
  const walk=staircase()
  for(let i=1;i<=7;i++)walk.push({x:4,z:3-i,y:(7+i)*3/10,deck:1,color:0x509fc4})
  for(let z=-4;z<=3;z++)walk.push({x:3,z,y:4.5,deck:2,color:gold})
  walk.push({x:4,z:3,y:4.5,deck:2,color:gold})
  $('deck').value='2'
  $('elevation').value='4.5'
  if($('brush').value==='Bridge')$('brush').value='Steps'
  r.landscape=[...(r.landscape??[]).filter(t=>!walk.some(p=>p.x===t.x&&p.z===t.z)),...walk]
})
$('clear-land').onclick=()=>edit(r=>delete r.landscape)
function inspect(){
  if(room)landscape()
  const tree=$('tree'),panel=$('fields')
  tree.replaceChildren();panel.replaceChildren()
  const node=room.nodes.find(n=>n.id===selected),actor=room.actors.find(a=>a.id===selected)
  if(!node&&!actor)selected=''
  const choose=(id,name)=>button(tree,name,()=>{selected=id;inspect()}).setAttribute('aria-current',String(id===selected))
  choose('','Camera & light')
  for(const n of room.nodes)choose(n.id,(n.parent?n.parent+' / ':'')+n.id)
  for(const a of room.actors)choose(a.id,'◇ '+a.id)
  if(!selected){
    const w=room.world
    button(panel,'Add particle effect',()=>edit(r=>(r.particles??=[]).push({preset:'magic',position:[0,1,0]}))).id='add-effect'
    for(const [index,settings] of (room.particles??[]).entries()){
      mountParticleEditor3D(panel,settings,next=>{
        const copy=structuredClone(room)
        if(next.preset!==settings.preset&&['rain','snow','wind','petals'].includes(next.preset)){
          next.position=[next.position[0],next.height,next.position[2]]
        }
        copy.particles[index]=next
        commit(copy)
      })
      button(panel,'Remove effect '+(index+1),()=>edit(r=>r.particles.splice(index,1)))
    }
    if(w.camera.kind==='perspective'){
      field('Shading',room.shading?.look??'realistic',(r,look)=>r.shading={...r.shading,look},['realistic','cel','anime'])
      if(room.shading?.look==='anime'){
        for(const [name,key,initial] of [['Paint bands (2–8)','bands',4],['Brush (0–1)','brush',.35],
          ['Rim light (0–1)','rim',0],['Shadow strength (0–1)','shadowStrength',1],['Ink (0–1)','ink',.85],['Ink width (0–5 px)','inkWidth',1.5]])
          field(name,room.shading[key]??initial,(r,v)=>r.shading[key]=v)
        for(const [name,key,initial] of [['Rim light (hex)','rimColor',0xffd994],['Ink (hex)','inkColor',0x19152c],['Shadow tint (hex)','shadowTint',0x8785d9]])
          field(name,(room.shading[key]??initial).toString(16).padStart(6,'0'),
            (r,v)=>r.shading[key]=/^[a-f0-9]{6}$/i.test(v)?parseInt(v,16):NaN)
      }
    }
    field('Camera XYZ',w.camera.position,(r,v)=>r.world.camera.position=v)
    field('Target XYZ',w.camera.target,(r,v)=>r.world.camera.target=v)
    const key=w.camera.kind==='perspective'?'fov':'height'
    field(key==='fov'?'Field of view (radians)':'Height',w.camera[key],(r,v)=>r.world.camera[key]=v)
    field('Sun enabled',!!w.sun,(r,v)=>{
      if(v)r.world.sun=starterRoom().world.sun
      else delete r.world.sun
    })
    if(w.sun){
      field('Sun XYZ',w.sun.position,(r,v)=>r.world.sun.position=v)
      field('Sun intensity',w.sun.intensity,(r,v)=>r.world.sun.intensity=v)
      field('Shadows',w.sun.shadows??false,(r,v)=>r.world.sun.shadows=v)
    }
    field('Ambient',w.ambient??1,(r,v)=>r.world.ambient=v)
    field('Navigation bounds (X, Z, X, Z)',room.bounds,(r,v)=>r.bounds=v)
  }else{
    const list=node?'nodes':'actors',item=node??actor
    const target=r=>r[list].find(n=>n.id===selected)
    field('Position XYZ',item.position??[0,0,0],(r,v)=>target(r).position=v)
    if(node){
      field('Parent',node.parent??'',(r,v)=>target(r).parent=v||undefined,['',...room.nodes.filter(n=>n.id!==selected).map(n=>n.id)])
      field('Rotation XYZ (radians)',node.rotation??[0,0,0],(r,v)=>target(r).rotation=v)
      field('Scale XYZ',node.scale??[1,1,1],(r,v)=>target(r).scale=v)
      field('Spin (radians/sec)',node.spin??0,(r,v)=>target(r).spin=v)
      field('Loop travel',!!node.travel,(r,v)=>target(r).travel=v?{offset:[0,1,0],seconds:2}:undefined)
      if(node.travel){
        field('Travel XYZ',node.travel.offset,(r,v)=>target(r).travel.offset=v)
        field('Round trip (seconds)',node.travel.seconds,(r,v)=>target(r).travel.seconds=v)
      }
      button(panel,'Duplicate subtree',()=>{
        const id=unique(node.id+'-copy')
        try{commit(duplicateRoomObject(room,node.id,id),id)}catch(error){status(error.message,true)}
      })
      if(node.shape!=='group'){
        field('Color (hex)',(node.color??0xffffff).toString(16).padStart(6,'0'),(r,v)=>target(r).color=/^[a-f0-9]{6}$/i.test(v)?parseInt(v,16):NaN)
        field('Solid bounds',!!node.solid,(r,v)=>target(r).solid=v)
      }
    }else{
      field('Behavior',actor.control,(r,v)=>{
        target(r).control=v
        if(v==='patrol')target(r).route??=[[-2,0,-2],[2,0,2]]
      },['static','player','patrol'])
      if(actor.control==='patrol')field('Patrol points (JSON)',JSON.stringify(actor.route),(r,v)=>target(r).route=JSON.parse(v))
      for(const clip of ['idle','walk','run','jump'])
        field(clip,actor[clip]??'',(r,v)=>target(r)[clip]=v||undefined,['',...loaded.get(actor.asset).clips.map(c=>c.name)])
      button(panel,'Duplicate actor',()=>edit(r=>r.actors.push({...target(r),id:unique('actor'),control:'static'})))
    }
    button(panel,'Remove',()=>edit(r=>{
      r[list]=r[list].filter(n=>n.id!==selected)
      r.assets=r.assets.filter(asset=>r.actors.some(a=>a.asset===asset.id))
    }))
  }
  lock()
}
function unique(name,data=room){
  let i=1
  while([...data.nodes,...data.actors].some(n=>n.id===name+i))i++
  return name+i
}
async function open(){
  if(dirty&&!confirm('Discard unsaved room changes?'))return
  const data=await post({kind:'open'})
  validateRoom(data.room)
  const incoming=new Map(),staged=[]
  try{
    for(const a of data.room.assets){
      if(a.id!=='glb-'+a.sha256)throw Error('Invalid model identity')
      if(!loaded.has(a.id)){
        const bytes=await (await fetch('/models/'+a.sha256+'.glb')).arrayBuffer()
        if(bytes.byteLength!==a.bytes||await assetHash(bytes)!==a.sha256)throw Error('Changed model '+a.id)
        loaded.set(a.id,await view.loadGLB(a.id,bytes));staged.push(a.id)
      }
      incoming.set(a.id,loaded.get(a.id))
    }
    for(const a of data.room.actors)for(const clip of [a.idle,a.walk,a.run,a.jump])
      if(clip&&!incoming.get(a.asset).clips.some(c=>c.name===clip))throw Error('Missing clip '+a.id+'/'+clip)
    createRoomSimulation(data.room)
  }catch(error){for(const id of staged){view.unloadGLB(id);loaded.delete(id)}throw error}
  for(const id of loaded.keys())if(!incoming.has(id)){view.unloadGLB(id);loaded.delete(id)}
  room=data.room;revision=data.revision;dirty=false;history.length=future.length=0
  reset();inspect();status(revision?'Room reopened':'Starter room · save to launch this room at startup')
}
async function save(){
  revision=(await post({kind:'save',room,revision})).revision
  dirty=false;status('Saved · open the game to play')
}
async function importModels(files){
  const json=files.find(f=>f.name==='manifest.json')
  const build=json&&JSON.parse(await json.text())
  const entries=build?build.entries.filter(e=>e.lod===$('tier').value).map(e=>castEntry(build,e.id,e.lod)):
    files.filter(f=>/\.glb$/i.test(f.name)).map(f=>({file:f.name,id:f.name.slice(0,-4)}))
  if(!entries.length)throw Error('No models at the selected detail tier')
  const next=structuredClone(room),added=[]
  try{
    for(const entry of entries){
      const file=files.find(f=>f.name===entry.file)
      if(!file)throw Error('Select the manifest and '+entry.file+' together')
      if(file.size>47*1024*1024)throw Error('Use a GLB up to 47 MiB. Select a smaller Avatarium detail tier.')
      status('Loading '+file.name)
      const bytes=await file.arrayBuffer(),sha256=await assetHash(bytes)
      if(build&&(entry.bytes!==bytes.byteLength||entry.sha256!==sha256))throw Error('Asset mismatch '+file.name)
      const asset='glb-'+sha256
      if(!loaded.has(asset)){
        const info=await view.loadGLB(asset,bytes)
        added.push(asset);loaded.set(asset,info)
        const raw=new Uint8Array(bytes)
        let binary=''
        for(let i=0;i<raw.length;i+=32768)binary+=String.fromCharCode(...raw.subarray(i,i+32768))
        await post({kind:'model',hash:sha256,base64:btoa(binary)})
      }
      if(!next.assets.some(a=>a.id===asset))next.assets.push({id:asset,bytes:bytes.byteLength,sha256})
      const id=unique(entry.id+'-',next)
      const clip=name=>loaded.get(asset).clips.find(c=>c.name.toLowerCase()===name)?.name
      next.actors.push({id,asset,position:[next.actors.length%2?2:-2,0,2],
        control:next.actors.length?'static':'player',idle:clip('idle'),walk:clip('walk'),run:clip('run'),jump:clip('jump')})
    }
    commit(next,next.actors.at(-1).id)
  }catch(error){for(const id of added){view.unloadGLB(id);loaded.delete(id)}throw error}
}
for(const shape of ['box','sphere','group'])$(shape).onclick=()=>{
  const next=structuredClone(room),id=unique(shape)
  next.nodes.push({id,shape,position:[-2,.5,0],color:0x87ddc4,castShadow:true})
  commit(next,id)
}
$('files').onchange=e=>{const files=[...e.target.files];e.target.value='';action(()=>importModels(files))}
$('open').onclick=()=>action(open)
$('save').onclick=()=>action(save)
$('export').onclick=()=>action(async()=>{
  await save()
  const url=URL.createObjectURL(await post({kind:'web'},'export'))
  const link=document.createElement('a')
  link.href=url;link.download='room.zip';link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  status('Exported checked web ZIP')
})
for(const [id,from,to] of [['undo',history,future],['redo',future,history]])$(id).onclick=()=>{
  if(!from.length)return
  to.push(room);room=from.pop();dirty=true;reset();inspect();status('Unsaved changes')
}
$('play').onclick=()=>{running=!running;last=undefined;$('play').textContent=running?'Pause':'Play';lock()}
$('step').onclick=()=>{if(running)$('play').click();simulation.step();draw()}
$('stop').onclick=reset
window.onkeydown=e=>{if(!e.target.matches('input,select'))keys.add(e.code)}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>keys.clear()
const resize=new ResizeObserver(()=>{view.resize($('stage').clientWidth,$('stage').clientHeight,Math.min(devicePixelRatio,2));draw()})
resize.observe($('stage'))
let raf
function loop(now){
  if(running){
    elapsed+=Math.min(.1,(now-(last??now))/1000);last=now
    const key=k=>Number(keys.has(k))
    while(elapsed>=1/60){
      simulation.step({x:key('KeyD')-key('KeyA'),z:key('KeyS')-key('KeyW'),run:keys.has('ShiftLeft'),jump:keys.has('Space')})
      elapsed-=1/60
      if(simulation.tick===$('breakpoint').valueAsNumber){
        $('play').click()
        status('Paused at tick '+simulation.tick)
        break
      }
    }
    draw()
  }
  raf=requestAnimationFrame(loop)
}
raf=requestAnimationFrame(loop)
window.addEventListener('pagehide',e=>{if(!e.persisted){cancelAnimationFrame(raf);resize.disconnect();display.dispose();view.dispose()}})
action(open)
