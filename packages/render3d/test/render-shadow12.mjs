import {shadowBox} from './render-parity.js'

export function fixture(){
  function box(...dimensions){
    return Object.fromEntries(Object.entries(shadowBox(...dimensions)).map(([k,v])=>[k,ArrayBuffer.isView(v)?Array.from(v):v]))
  }
  return [box(.05,.05,.001,0,0,-.0005),box(.003,.002,.00035,.00995,.00436,.004)]
}

export async function check(boxes){
  const {createViewport}=await import('@morvillestudios/maverick/render3d')
  const {Matrix4}=await import('three')
  const canvas=document.createElement('canvas'),view=createViewport(canvas,{studio:true})
  const gl=canvas.getContext('webgl2'),center=[.03,1.61,.09],size=400,ppm=size/.038
  const camera={kind:'orthographic',height:.038,target:center,position:[.03,1.61,1.09]}
  const palette=new Float32Array(32),focus={center,size:.05}
  const parts=boxes.map((b,i)=>({...b,positions:new Float32Array(b.positions),normals:new Float32Array(b.normals),
    uvs:new Float32Array(b.uvs),indices:new Uint16Array(b.indices),joints:new Uint16Array(b.joints).fill(i),
    weights:new Float32Array(b.weights)}))
  new Matrix4().makeTranslation(...center).toArray(palette)
  const assert=(pass,message)=>{if(!pass)throw Error(message)}
  const reports=[]
  try{
    view.resize(size,size,1)
    for(const sign of [1,-1]){
      const position=[3.3*sign,4.2*sign,5.4],live={parts,palette}
      const x=Math.round(200+ppm*(.00995-.004*position[0]/5.4))-11
      const centerY=200+ppm*(.00436-.004*position[1]/5.4)
      const y=Math.round(centerY)-14
      function draw(shadows,shadowFocus){
        view.render({camera,nodes:[],live,sun:{position,intensity:2,shadows,shadowSize:2048,shadowFocus},ambient:.45})
        const pixels=new Uint8Array(22*28*4)
        gl.readPixels(x,y,22,28,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      const report={sign,frames:0,legacy:0,focused:0,maxError:0,maxStepError:0,removed:0}
      report.edges=[]
      let previous
      for(const dir of [1,-1])for(let i=0;i<24;i++){
        const offset=dir*(i/23-.5)*12
        new Matrix4().makeTranslation(center[0],center[1]+offset/ppm,center[2]).toArray(palette,16)
        const off=draw(false),legacy=draw(true),on=draw(true,focus)
        const edge=[]
        for(let row=0;row<28;row++){
          let shaded=0
          for(let col=0;col<22;col++){
            const index=4*(22*row+col)
            if(off[index]-legacy[index]>15)report.legacy++
            if(off[index]-on[index]>15){report.focused++;shaded++}
          }
          if(shaded>=11)edge.push(row)
        }
        assert(edge.length&&edge.at(-1)-edge[0]+1===edge.length,'Missing or detached shadow')
        // Follow the edge inside the window with the opposite edge clipped.
        const side=offset<0?1:-1
        const measured=y+(side>0?edge.at(-1)+1:edge[0])
        const expected=centerY+offset+side*ppm*(.001+.000175*4.2/5.4)
        const error=measured-expected
        report.maxError=Math.max(Math.abs(error),report.maxError)
        report.edges.push([measured,expected,edge.length])
        if(previous&&previous.side===side){
          const delta=measured-previous.measured,travel=offset-previous.offset
          assert(delta*travel>=0,'Shadow reversed direction')
          report.maxStepError=Math.max(report.maxStepError,Math.abs(delta-travel))
        }
        previous={measured,offset,side}
        report.frames++
      }
      live.parts=parts.slice(0,1)
      const off=draw(false),on=draw(true,focus)
      report.removed=on.reduce((count,v,i)=>count+(Math.abs(off[i]-v)>1),0)
      assert(!report.removed&&report.focused>report.legacy&&gl.getError()===gl.NO_ERROR,JSON.stringify(report))
      assert(report.frames===48&&report.maxError<=2&&report.maxStepError<=1,
        'Moving shadow exceeded approved edge or motion tolerance '+JSON.stringify(report))
      reports.push(report)
    }
    return reports
  }finally{view.dispose()}
}
