import assert from 'node:assert/strict'

// Cinemo's reference exports have one picture per video tick and one AAC
// block per 1024 sample ticks. Check the original timeline before decoding.
export function verifyPackets({streams,packets},baseline,count,id){
  assert.equal(streams.length,2,id)
  const video=streams.find(s=>s.codec_type==='video')
  const audio=streams.find(s=>s.codec_type==='audio')
  assert(video&&audio&&video.index!==audio.index,id)
  const [fps,denominator]=baseline.fps.split('/').map(Number)
  const samples=Math.round(baseline.audioSeconds*Number(baseline.sampleRate))
  const next=new Map([[video.index,0],[audio.index,0]])
  for(const packet of packets){
    const {stream_index:index,pts,dts,duration,size,flags}=packet
    const at=next.get(index)
    const where=id+' stream '+index+' tick '+at
    assert(at!==undefined,where)
    assert(Number.isSafeInteger(Number(size))&&Number(size)>0,where+' empty packet')
    assert(typeof flags==='string'&&!/[CD]/.test(flags),where+' corrupt or discarded')
    assert.equal(pts,at,where+' presentation time')
    assert.equal(dts,at,where+' decode time')
    assert.equal(duration,index===video.index?1:1024,where+' duration')
    next.set(index,at+duration)
  }
  for(const [s,base,end,block] of [[video,denominator+'/'+fps,count,1],[audio,'1/'+baseline.sampleRate,samples,1024]]){
    const where=id+' '+s.codec_type
    assert.equal(s.time_base,base,where+' time base')
    assert.equal(s.start_pts,0,where+' start')
    assert.equal(next.get(s.index),end,where+' packet coverage')
    assert.equal(s.duration_ts,end,where+' duration')
    assert.equal(Number(s.nb_frames),end/block,where+' count')
  }
  return {video,audio}
}
