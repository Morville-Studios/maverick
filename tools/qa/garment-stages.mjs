// Inject only in the disposable host. The auditor and its spatial index come
// from the same Avatarium fixture as the final per-frame contact assertions.
export function auditStages(adapt){
  adapt('const rows=[],hashes=[],frames=[]','const rows=[],hashes=[],frames=[],stages=[]')
  adapt('  const obstacles=[obstacle]',`  const obstacles=[obstacle]
  const panels=clothes.map(({mesh})=>surface({...mesh}))
  function inspect(key){
    const row={body:0,self:0,between:0}
    for(const [index,a] of panels.entries()){
      a.p=clothes[index][key]
      refit(a)
      row.body+=intersections(a,body)
      row.self+=intersections(a,a)
      for(let i=0;i<index;i++)row.between+=intersections(a,panels[i])
    }
    return row
  }`)
  adapt('    for(const c of clothes)c.deform()',`    refit(body)
    const skin=inspect('skinned')
    for(const c of clothes)c.deform()
    stages.push({weight,motion,tick:hashes.length%90,skin,cage:inspect('p')})`)
  adapt('JSON.stringify({rows,hashes,frames})','JSON.stringify({rows,hashes,frames,stages})')
}
