// Run from a disposable Cinemo project with ffmpeg and ffprobe on PATH.
// Pass the 0.13 review delivery directory and optionally the fresh audio.json.
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {verifyPackets} from './cinemo-packets.mjs'

const json=file=>JSON.parse(readFileSync(file,'utf8'))
const reference=resolve(process.argv[2])
if(process.argv[3]){
  const baseline=json(resolve(reference,'../audio-after.json'))
  const candidate=json(resolve(process.argv[3]))
  for(const field of ['length','channels','sampleRate','mix','solo','sounds','static1','static2','capture']){
    assert.deepEqual(candidate[field],baseline[field],field)
  }
  for(const mode of ['static1','static2','capture']){
    const track=candidate[mode]
    assert.equal(track.count,420)
    assert.equal(track.sampled,mode==='capture'?420:0)
    assert.equal(track.wrongTimes,0)
    assert.equal(track.sha256,baseline.static1.sha256)
  }
  console.log('Matched repeated mixes, solo buses, static and captured PCM and sample times')
}
const rows=json(resolve(reference,'summary.json'))
assert.equal(rows.length,20)
const names=new Set(),audioChanges=[]
for(const cut of ['original','cinematic'])assert.equal(rows.filter(r=>r.cut===cut).length,10,cut)
let frames=0,shots=0,changes=0,audioPackets=0
const ff=(command,args)=>execFileSync(command,['-v','error',...args],{encoding:'utf8',maxBuffer:8*1024*1024})
for(const {cut,name,C:baseline,frames:count,BC} of rows){
  const id=cut+' '+name
  assert(['original','cinematic'].includes(cut))
  assert(!names.has(id))
  names.add(id)
  const dir=cut==='original'?'Cinemo - Top 10':'Cinemo - Cinematic'
  const file=resolve('CinemoLibrary',dir,name+'.mp4')
  const hashes=json(resolve(reference,id+'.json')).C
  assert.equal(hashes.length,count,id)
  const probe=JSON.parse(ff('ffprobe',['-show_streams','-show_packets','-show_entries',
    'packet=stream_index,pts,dts,duration,flags,size','-of','json',file]))
  const {video,audio}=verifyPackets(probe,baseline,count,id)
  audioPackets+=Number(audio.nb_frames)
  assert.deepEqual([video.width,video.height,video.pix_fmt,video.r_frame_rate,video.codec_name,
    audio.channels,audio.sample_rate,audio.codec_name,+video.start_time,+audio.start_time],
    [baseline.width,baseline.height,baseline.pixel,baseline.fps,baseline.codec,
      baseline.channels,baseline.sampleRate,baseline.audioCodec,baseline.videoStart,baseline.audioStart],id)
  assert(Math.abs(+video.duration-Number(audio.duration))<.06,id)
  const decode=(stream,...options)=>ff('ffmpeg',['-xerror','-threads','2','-i',file,'-map','0:'+stream+':0',...options,'-']).trim()
  const actual=decode('v','-fps_mode','passthrough','-f','framehash').split(/\r?\n/).filter(line=>!line.startsWith('#'))
  assert.equal(actual.length,count,id)
  const changed=[]
  actual.forEach((line,index)=>{
    const fields=line.split(',').map(s=>s.trim())
    assert.equal(+fields[2],index,id)
    assert.equal(+fields[3],1,id)
    if(fields.at(-1)!==hashes[index])changed.push(index)
  })
  if(cut==='cinematic'){
    assert(BC.cuts.length>0)
    let previous
    for(const {first,last} of BC.cuts){
      assert(Number.isInteger(first)&&Number.isInteger(last)&&first>=0&&first<=last&&last<count,id)
      if(previous!==undefined)assert.equal(first,previous+1,id+' nonconsecutive shots')
      previous=last
      shots++
    }
  }
  const exactAudio=decode('a','-c:a','pcm_f32le','-f','hash')===baseline.audio
  console.log(JSON.stringify({id,count,changed:changed.length,first:changed[0],exactAudio}))
  if(!exactAudio)audioChanges.push(id)
  frames+=count
  changes+=changed.length
}
for(const {name} of rows)assert(names.has('original '+name)&&names.has('cinematic '+name),name)
console.log({frames,shots,changes,audioChanges,audioPackets})
assert.deepEqual(audioChanges,[],'Decoded audio does not match the reference')
assert.equal(frames,13230)
assert.equal(shots,139)
assert.equal(changes,0)
