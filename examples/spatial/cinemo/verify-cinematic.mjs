import assert from 'node:assert/strict'
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
const server=await createServer({server:{host:'127.0.0.1',port:5198,strictPort:true,watch:null,hmr:false}})
await server.listen()
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()==='log')console.log(m.text())})
 await page.route('**/test-stage.html',r=>r.fulfill({contentType:'text/html',body:'<canvas></canvas>'}))
 await page.goto('http://127.0.0.1:5198/test-stage.html')
 const result=await page.evaluate(async short=>{
  const {propose,scripts,shotAt}=await import('/src/film.ts')
  const {mount}=await import('/src/viewport.ts')
  const {animeEnabled,validCinema}=await import('/src/cinematic.ts')
  const {review}=await import('/src/director.ts')
  const f=propose(scripts['Walk-Past'])
  const line=f.cues.find(c=>c.line)
  const cut=(line.start+line.end)/2
  const base=f.shots[0]
  f.shots=[base,{...base,camera:'Maya close-up',start:line.start,lens:40},
    {...base,camera:'Leo close-up',start:cut,locked:true,lens:40}]
  const canvas=document.querySelector('canvas')
  const output={width:320,height:180}
  const host=await mount(canvas,f,output)
  function show(index,shot=f.shots[shotAt(f,index/24)]){
    const before=host.evaluations
    host.draw(f,index/24,shot)
    if(host.evaluations!==before+1)throw Error('extra actor sampling')
  }
  function signature(){
    const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
    let hash=0
    for(const b of data)hash=Math.imul(hash,31)+b|0
    return {hash,pose:JSON.stringify([host.joints('Maya'),host.joints('Leo')])}
  }
  try{
    show(120)
    const direct=signature()
    let sequential
    for(let i=0;i<240;i+=short?24:1){
      show(i)
      if(i===120)sequential=signature()
      if(i%48===0)console.log('frame '+i)
    }
    show(0);show(120)
    const restart=signature()
    const split={...base,second:'Leo close-up'}
    show(120,split)
    const a=signature()
    show(120,{...split,right:{cinema:{look:'cel'}}})
    const b=signature()
    if(animeEnabled){
      const anime={look:'anime',bands:3,ink:.7,inkWidth:2,brush:.5,inkColor:0x151126,shadowTint:0x6465ac}
      if(!validCinema(anime)||validCinema({...anime,bands:3.5})||validCinema({...anime,inkColor:0x1000000}))
        throw Error('Anime project validation failed')
      show(120,{...split,right:{cinema:anime}})
      const painted=signature()
      if(painted.hash===a.hash||painted.hash===b.hash||painted.pose!==a.pose)
        throw Error('Anime camera did not preserve pose and change pixels')
      show(120,{...split,right:{cinema:{...anime,brush:0,ink:0}}})
      if(signature().hash===painted.hash)throw Error('Anime controls had no effect')
      show(120,{...split,right:{cinema:anime}})
      if(signature().hash!==painted.hash)throw Error('Anime output changed when replayed')
    }else if(validCinema({look:'anime'}))throw Error('Incompatible look accepted')
    show(120,{...base,camera:'Maya close-up'})
    const c=signature()
    const dusk={lamp:4,window:3,fill:.3,key:6,rolloff:.75,focus:2,aperture:2.8,bloom:.3,contacts:.6}
    show(120,{...split,right:{cinema:dusk}})
    const lit=signature()
    show(120,{...split,right:{cinema:{...dusk,focus:5,roll:5,exposure:1}}})
    if(lit.hash===signature().hash||lit.hash===a.hash||lit.pose!==a.pose)throw Error('lighting or lens pass failed')
    show(120,split)
    if(signature().hash!==a.hash)throw Error('look leaked to next shot')
    let protectedShot=false
    try{protectedShot=!review(f,[{shot:3,camera:'Wide master',reason:'test'}]).length}catch(e){protectedShot=e.message.includes('protected')}
    output.width=1920;output.height=1080
    show(120,split)
    const hd=signature()
    return {same:[sequential,restart,a,b,c,hd].every(s=>s.pose===direct.pose),
      pixels:direct.hash===sequential.hash&&direct.hash===restart.hash,split:a.hash!==b.hash&&c.hash!==a.hash,protectedShot,
      count:host.evaluations,cut}
  }finally{host.dispose()}
 },process.argv.includes('--short'))
 console.log(result)
 for(const key of ['same','pixels','split','protectedShot'])assert.equal(result[key],true,key)
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
