// Compare JSONL receipts from clean14.mjs without repeating GPU work.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

async function read(file){
  const rows=(await readFile(file,'utf8')).trim().split(/\r?\n/).map(line=>JSON.parse(line))
  const looks=new Map(rows.map(row=>[row.look,row]))
  assert.equal(rows.length,looks.size,'Duplicate look')
  return looks
}

const [before,after]=await Promise.all(process.argv.slice(2).map(read))
assert.equal(process.argv.length,4,'Expected baseline and replay receipts')
for(const [look,a] of before){
  const b=after.get(look)
  assert(b,'Missing replay for '+look)
  assert.equal(a.adapter,b.adapter)
  assert.equal(a.precise,b.precise)
  assert.deepEqual(a.inputs,b.inputs)
  assert([1,2].includes(a.inputs.length))
  const count=(look==='jacket'?21:5)*a.inputs.length
  assert.equal(a.frames.length,count)
  assert.equal(b.frames.length,count)
  const differences=[]
  for(const [i,left] of a.frames.entries()){
    const right=b.frames[i]
    assert.equal(left.name,right.name)
    assert.equal(left.i,right.i)
    for(const field of ['pose','geometry','hash']){
      assert.match(left[field],/^[0-9a-f]{64}$/)
      assert.match(right[field],/^[0-9a-f]{64}$/)
      if(left[field]!==right[field])differences.push([right.name,right.i,field])
    }
  }
  console.log({look,count,differences})
  if(differences.length)process.exitCode=1
}
for(const look of after.keys()){
  if(!before.has(look)){
    assert(before.has('cel')&&['ink','authored'].includes(look),'Unexpected extra look')
    console.log('Candidate only, no baseline comparison',look)
  }
}
