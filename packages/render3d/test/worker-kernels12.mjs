// Bundle once against the installed package. Both realms run this module.
import {BrowserJobPool,runBrowserJobs,RigidWorld2D,GridPathfinder,sampleSpriteSkin2D} from '@morvillestudios/maverick'
import {steerCrowd3D,StaticChunks3D} from '@morvillestudios/maverick/production'
import {parseCubeData} from '@morvillestudios/maverick/color'
export {BrowserJobPool,runBrowserJobs}

const shape={kind:'circle',radius:1}
const skin={joints:[{parent:-1,keys:[{time:0,x:0,y:0},{time:1,x:3,y:2,angle:.2}]}],
  vertices:[{uv:{x:0,y:0},weights:[{joint:0,weight:1,offset:{x:2,y:3}}]}],triangles:[]}

export function execute({input}){
  const {kind,words,shared}=input
  if(shared&&Atomics.load(words,0)!==1)throw Error('Input not ready')
  const seed=words[1]
  let output
  switch(kind){
    case 'physics':{
      const world=new RigidWorld2D({x:0,y:12})
      world.add({shape,mass:0,x:0,y:2})
      const b=world.add({shape,x:0,y:-1,velocity:{x:0,y:seed%3}})
      for(let i=0;i<60;i++)world.step(1/60)
      output=[b.x,b.y,b.velocity.y,b.sleeping]
      break
    }
    case 'pathfinding':
      output=GridPathfinder.findPath({x:0,y:0},{x:7,y:7},
        {columns:8,rows:8,isWalkable:(x,y)=>x!==3||y===seed%8})
      break
    case 'animation':
      output=sampleSpriteSkin2D(skin,seed%60/60)
      break
    case 'crowd':{
      const agent=(id,x,dx)=>({id,x,y:0,z:0,radius:.2,height:1.8,velocity:{x:dx,z:0}})
      output=[...steerCrowd3D([agent('a',-.3,1),agent('b',.3+seed%8/100,-1)],1/60)]
      break
    }
    case 'visibility':{
      const chunks=new StaticChunks3D(Array.from({length:32},(_,i)=>({
        min:[i,0,0],max:[i+.8,1,1],id:i
      })))
      output=chunks.query({min:[seed%16,0,0],max:[seed%16+4,1,1]}).map(c=>c.id)
      break
    }
    case 'asset':{
      const lut=new TextDecoder().decode(new Uint8Array(words.buffer,8,words[words.length-1]).slice())
      output=[...parseCubeData(lut).data]
      break
    }
    case 'fail':throw Error('Controlled worker error')
    default:throw Error('Unknown task')
  }
  if(shared)Atomics.store(words,0,2)
  return {kind,seed,output}
}
if(typeof WorkerGlobalScope!=='undefined'&&globalThis instanceof WorkerGlobalScope){
  globalThis.onmessage=event=>globalThis.postMessage(execute(event.data))
}
