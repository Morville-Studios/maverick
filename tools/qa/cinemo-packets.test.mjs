import test from 'node:test'
import assert from 'node:assert/strict'
import {verifyPackets} from './cinemo-packets.mjs'

const baseline={fps:'24/1',audioSeconds:4096/44100,sampleRate:'44100'}
function fixture(){
  const stream=(index,codec_type,time_base,duration_ts,nb_frames)=>
    ({index,codec_type,time_base,start_pts:0,duration_ts,nb_frames})
  const streams=[stream(0,'video','1/24',2,2),stream(1,'audio','1/44100',4096,4)]
  const packet=(stream_index,pts,duration)=>({stream_index,pts,dts:pts,duration,size:'128',flags:'K__'})
  const packets=[packet(0,0,1),packet(1,0,1024),packet(1,1024,1024),
    packet(0,1,1),packet(1,2048,1024),packet(1,3072,1024)]
  return {streams,packets}
}

test('Cinemo checks each stream independently across interleaved packets',()=>{
  const input=fixture()
  const {audio,video}=verifyPackets(input,baseline,2,'fixture')
  assert.equal(audio.index,1)
  assert.equal(video.index,0)
})

for(const [name,edit,reason] of [
  ['audio timestamp gap',p=>p[2].pts++,/presentation time/],
  ['repeated picture',p=>p[3].pts=0,/presentation time/],
  ['missing audio block',p=>p.splice(2,1),/presentation time/],
  ['missing last block',p=>p.pop(),/packet coverage/],
  ['decode time jump',p=>p[3].dts++,/decode time/],
  ['damaged packet',p=>p[3].flags='K_C',/corrupt/],
  ['discarded audio',p=>p[1].flags='KD_',/discarded/],
  ['empty packet',p=>p[0].size='0',/empty packet/],
  ['short audio block',p=>p[4].duration--,/duration/],
  ['unexpected track',p=>p[4].stream_index=2,/stream 2/],
  ['wrong clock',(_,s)=>s[1].time_base='1/48000',/time base/],
  ['incorrect track duration',(_,s)=>s[0].duration_ts++,/duration/]
]){
  test('Cinemo rejects '+name,()=>{
    const {packets,streams}=fixture()
    edit(packets,streams)
    assert.throws(()=>verifyPackets({packets,streams},baseline,2,'fixture'),reason)
  })
}
