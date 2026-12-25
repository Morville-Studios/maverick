import {ComponentTable,componentTransfers,type ComponentBlock} from '@morvillestudios/maverick'

type Columns={x:Float32Array;speed:Float32Array;life:Float32Array;score:Float32Array}
// This function is pure and has no closure dependencies in the worker.
function advance({first,count,columns,dt,system}:ComponentBlock<Columns>){
  for(let i=0;i<count;i++){
    if(system==='movement'||system==='all')columns.x[i]+=columns.speed[i]*dt
    if(system==='projectile'||system==='all')columns.life[i]=Math.max(0,columns.life[i]-1)
    if(system==='gameplay'||system==='all')columns.score[i]=(columns.score[i]+((first+i)%3===0?2:1))%100
  }
}

export async function check(){
  const script='onmessage=e=>{const b=e.data.input;('+advance+')(b);postMessage(b,('+componentTransfers+')(b))}'
  const url=URL.createObjectURL(new Blob([script],{type:'text/javascript'}))
  const results=[]
  try{
    for(const count of [1000,10000]){
      for(const system of ['movement','projectile','gameplay','all']){
        const make=()=>({x:new Float32Array(count),speed:new Float32Array(count),
          life:new Float32Array(count),score:new Float32Array(count)})
        const ref=make(),dt=1/120
        for(let i=0;i<count;i++){
          ref.x[i]=i;ref.speed[i]=i%9-4;ref.life[i]=30+i%90;ref.score[i]=i%100
        }
        for(const mode of ['baseline','serial','worker']){
          let launches=0
          const game=new ComponentTable(make(),{partitions:2,worker:mode!=='worker'?undefined:()=>{
            launches++;return new Worker(url)
          }})
          try{
            if(mode!=='baseline'){
              for(let i=0;i<count;i++)game.set(String(i),{x:i,speed:i%9-4,life:30+i%90,score:i%100})
              game.register({id:system,order:0,run:advance})
            }
            const times:number[]=[]
            let startup=0
            for(let tick=0;tick<64;tick++){
              const t=performance.now()
              if(mode==='baseline')advance({first:0,count,columns:ref,system,dt,edits:[]})
              else if(mode==='serial')game.update(dt)
              else await game.updateAsync(dt)
              const elapsed=performance.now()-t
              if(tick===0)startup=elapsed
              if(tick>=4)times.push(elapsed)
            }
            if(mode!=='baseline')for(let i=0;i<count;i++){
              const row=game.get(String(i))!
              if(row.x!==ref.x[i]||row.life!==ref.life[i]||row.score!==ref.score[i]||row.speed!==ref.speed[i])
                throw Error('Divergent '+system+' '+mode+' '+i)
            }
            times.sort((a,b)=>a-b)
            const {peakBytes,transferBytes}=game.stats
            if(mode==='worker'&&(launches!==2||transferBytes!==32*count))throw Error('Worker transfer failed')
            const p95=times[56],peak=mode==='baseline'?count*16:peakBytes
            results.push({count,mode,system,startup,p95,p99:times[59],launches,peak,transferBytes,
              pass:p95<=(count===1000?2:8)&&peak<=(count===1000?8:32)*1024*1024})
          }finally{
            game.dispose()
            if(game.stats.bytes||game.stats.workers||game.size)throw Error('Storage retained')
          }
        }
      }
    }
    const t=new ComponentTable({x:new Float32Array(2)},{worker:()=>new Worker(url)})
    t.register({id:'cancel',order:0,run(){throw Error('unexpected fallback')}})
    t.set('a',{x:1})
    const c=new AbortController()
    const job=t.updateAsync(1,c.signal)
    c.abort()
    let cancelled=false
    try{await job}catch(e){cancelled=e instanceof DOMException&&e.name==='AbortError'}
    if(!cancelled||t.stats.workers||t.get('a')?.x!==1)throw Error('Invalid cancellation')
    t.dispose()
    return {agent:navigator.userAgent,warmup:4,measured:60,results}
  }finally{URL.revokeObjectURL(url)}
}
