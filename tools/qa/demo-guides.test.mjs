import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync} from 'node:fs'

const portal='docs/tutorial/'
const games={
  "office": "office3d",
  "signal-run": "../docs/tutorial/signal-run",
  "town": "spatial/town",
  "cinema": "spatial/cinema",
  "controller": "controller",
  "examples/basic": "basic",
  "examples/circus": "circus",
  "examples/kungfu": "kungfu",
  "market": "management",
  "mission": "mission",
  "islands": "../docs/tutorial/islands",
  "beacon": "spatial/beacon"
}
const read=path=>readFileSync(path,'utf8').replaceAll('\r\n','\n')
const gallery=read(portal+'examples.html')
const guide=html=>html.match(/<details id="engine-guide"[\s\S]*?<\/details>/)?.[0]
const website='https://maverick.morvillestudios.com/'
const repo='https://github.com/Morville-Studios/maverick/blob/master/'
for(const [route,source] of Object.entries(games)){
  test(route+' teaches its features and links back to working examples',()=>{
    const html=read(portal+route+'/index.html')
    const notes=guide(html)
    assert.ok(notes && notes.split('<li ').length>=4)
    assert.equal(notes,guide(read('examples/'+source+'/index.html')),'Rebuild the hosted demo')
    assert.ok(gallery.includes('href="./'+route+'/'))
    for(const row of notes.matchAll(/<li [^>]*>(.*?)<\/li>/g)){
      const [lesson,code]=Array.from(row[1].matchAll(/href="([^"]+)"/g),m=>m[1])
      assert.ok(code.startsWith(repo) && existsSync(code.slice(repo.length)),code)
      assert.ok(lesson.startsWith(website),lesson)
      const [page,section]=lesson.slice(website.length).split('#')
      const chapter=read(portal+page)
      if(section)assert.ok(chapter.includes('id="'+section+'"'),lesson)
      assert.ok(chapter.includes('href="./'+route+'/#engine-guide"'),route+' missing from '+lesson)
    }
    for(const match of html.matchAll(/(?:src|href)="(\.\.?\/[^"?#]+)"/g)){
      assert.ok(existsSync(portal+route+'/'+match[1]),match[1])
    }
  })
}
test('gallery covers the full demo set with local previews',()=>{
  assert.equal(gallery.match(/<article class="showcase-card"/g).length,Object.keys(games).length)
  for(const [,src] of gallery.matchAll(/<img [^>]*src="(\.[^"]+)"/g))assert.ok(existsSync(portal+src),src)
})

test('Signal Run serves the two declared Avatarium models from its own export',()=>{
  const root=portal+'signal-run/'
  const {assets}=JSON.parse(read(root+'room.json'))
  assert.equal(assets.length,2)
  assert.deepEqual(readdirSync(root+'models').sort(),assets.map(a=>a.sha256+'.glb').sort())
  for(const {sha256,bytes} of assets){
    const model=readFileSync(root+'models/'+sha256+'.glb')
    assert.equal(model.length,bytes)
    assert.equal(createHash('sha256').update(model).digest('hex'),sha256)
  }
})
