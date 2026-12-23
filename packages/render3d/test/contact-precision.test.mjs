import test from 'node:test'
import assert from 'node:assert/strict'
import {ContactSurface3D} from '../dist/runtime-physics.js'

// Engine-owned control in integer centimetres. Sample cell centres through the
// public interface so the test never reaches into the solver's depth storage.
test('rounded source grid preserves the half-open boundary across 48 rigid poses',()=>{
  const columns=244, rows=160, grid={left:0,top:0,columns,rows,pitch:.01}
  const precise=new ContactSurface3D(grid), roundedMetres=new ContactSurface3D(grid)
  const indices=[0,1,2]
  let cells=0, projections=0, outliers=0
  try {
    for(let pose=0;pose<48;pose++){
      const origin=pose/8
      const transform=[0,1,0,0,-1,0,0,0,0,0,1,0,origin,0,0,1]
      const source=new Float32Array([11,-8,1,128,-8,1,11,-64,1])
      const local=Float64Array.from(source,n=>n/100)
      precise.update(local,indices,transform)
      roundedMetres.update(Float32Array.from(local),indices,transform)
      function check(x,y){
        const sample=[origin+(y+.5)/100,(x+.5)/100,.08217]
        const z=precise.project(sample)[2]
        assert.equal(z,x>=11&&x<=128&&y>=8&&y<=64?Math.fround(.01):sample[2])
        return {sample,z}
      }
      for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
        const {sample,z}=check(x,y)
        if(Math.abs(roundedMetres.project(sample)[2]-z)>.072)outliers++
        cells++
      }
      for(let i=0;i<7381;i++){
        check((i*67+pose)%columns,(i*11+pose)%rows)
        projections++
      }
    }
    assert.equal(cells,1873920)
    assert.equal(projections,354288)
    assert.ok(outliers>0,'The Float32 control must exhibit the edge error')
  }finally{precise.dispose();roundedMetres.dispose()}
})
