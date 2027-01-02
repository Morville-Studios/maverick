import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'

// Preserve the failed originals and the corrected poses with unmatched clocks.
// The third control set also freezes practice at frame 108 on both baselines.
export function referenceSet(game,label){
  return (label==='prior121'?'checks121':'checks')+(game==='arena'?'-poses2-match2':'')
}

export function chunkBytes(chunks){
  assert.ok(chunks.length,'Missing JavaScript output')
  return {
    largestJS:Math.max(...chunks.map(data=>data.length)),
    gzipJS:chunks.reduce((sum,data)=>sum+gzipSync(data).length,0),
    bundleBytes:chunks.reduce((sum,data)=>sum+data.length,0)
  }
}

export function summary(values){
  if(!values.length)return null
  const sorted=[...values].sort((a,b)=>a-b)
  return [.5,.95,.99].map(q=>sorted[Math.ceil(q*sorted.length)-1])
}

// Called only after unmount. Decode the original screenshots for comparison,
// keeping these temporary analysis contexts outside the renderer counters.
export async function comparePng(left,right){
  async function pixels(bytes){
    const img=new Image()
    img.src='data:image/png;base64,'+bytes
    await img.decode()
    const area=new OffscreenCanvas(img.width,img.height)
    const ctx=area.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,img.width,img.height)
  }
  const [a,b]=await Promise.all([pixels(left),pixels(right)])
  if(a.width!==b.width||a.height!==b.height)throw Error('Different screenshot sizes')
  let peak=0,changed=0,large=0,sum=0
  for(let i=0;i<a.data.length;i+=4){
    if(a.data[i+3]!==255||b.data[i+3]!==255)throw Error('Unreadable page screenshot')
    let difference=0
    for(let c=0;c<3;c++){
      const delta=Math.abs(a.data[i+c]-b.data[i+c])
      difference=Math.max(difference,delta)
      sum+=delta
    }
    if(difference>12)large++
    if(difference>0)changed++
    peak=Math.max(peak,difference)
  }
  const count=a.width*a.height
  return {mean:sum/(count*3),fraction:large/count,changed,peak}
}

export function checkReplacement(game,before,after){
  assert.equal(after.browser.product,before.browser.product)
  assert.equal(after.result.adapter,before.result.adapter)
  assert.ok(after.result.adapter&&!/swiftshader|software|llvmpipe/i.test(after.result.adapter))
  assert.equal(after.info.id,before.info.id)
  assert.deepEqual(after.info.positions,before.info.positions,'different input outcome')
  const cards=game==='cards'||game==='arena'
  if(cards){
    if(before.build?.original)assert.equal(before.build.original,after.build.original,'Different consumer revision')
    assert.deepEqual(JSON.parse(after.info.pose),JSON.parse(before.info.pose),'different card pose')
    assert.ok(after.result.match>0&&after.result.match===before.result.match,'wrong number of cards')
    if(game==='arena'){
      assert.ok(after.result.meshes>0&&before.result.meshes===after.result.meshes,'missing hand meshes')
      assert.deepEqual(after.result.materials,before.result.materials)
      assert.equal(after.result.materials.foil,'mesh')
      for(const key of ['front','back','edge','tilt','light'])assert.equal(after.result.materials[key].coated,true)
    }
  }else assert.notEqual(after.info.positions[0],after.info.positions[1],'movement did not reach gameplay')
  const phases=[after.result,after.result.matchProbe].filter(Boolean)
  if(after.separatePhases){
    assert.ok(after.result.setup&&after.result.teardown,'Missing launch or teardown evidence')
    assert.ok(!cards||after.result.matchProbe,'Missing practice evidence')
    phases.push(after.result.setup,after.result.teardown,...after.result.recovery??[])
    assert.equal(after.result.teardown.scheduled,0,'Animation callback survived unmount')
  }
  for(const probe of phases){
    assert.equal(probe.gpuContexts,1)
    if(probe!==after.result.teardown){
      assert.equal(probe.visible.length,1)
      assert.equal(probe.visible[0][0],'webgl2')
      assert.deepEqual(probe.visible[0].slice(1),before.result.visible[0].slice(1))
    }
    for(const transfer of ['visibleCopy','frameUpload','gpuCopy','gpuUpload'])
      assert.equal(probe[transfer]??0,0,transfer)
  }
  for(const label of cards?['active','match','initial',...Object.keys(after.result.materials??{})]:['active']){
    const image=after.images?.[label]
    assert.ok(image,'Missing image comparison for '+game+' '+label)
    assert.ok(image.mean<=2&&image.fraction<=0.01,'Image difference outside tolerance for '+game+' '+label)
  }
}
