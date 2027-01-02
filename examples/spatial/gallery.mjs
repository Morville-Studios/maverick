import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {gzipSync,gunzipSync} from 'node:zlib'
import {output} from './build.mjs'
import {buildLessons} from './lessons.mjs'

// By default stage a separate overlay. Explicit sync copies only audited exports.
const sync=process.argv.includes('--sync-portal')
const codeOnly=process.argv.includes('--code-only')
assert.ok(!codeOnly||sync,'--code-only requires --sync-portal and an existing gallery')
const dest=sync?path.resolve('docs/tutorial'):fs.mkdtempSync(path.join(output,'../gallery-'))
const inventory=JSON.parse(fs.readFileSync(path.join(output,'inventory.json')))
const portal=path.resolve('docs/tutorial')
for(const name of ['cinema','town','office','circus','kungfu']){
  const {files,requests}=inventory[name]
  assert.ok(requests?.includes('index.html'),'Run the browser export audit first')
  for(const {file,sha256} of files){
    assert.ok(file.split('/').every(part=>/^[\w.-]+$/.test(part)&&!part.startsWith('.')))
    const data=fs.readFileSync(path.join(output,name,file))
    assert.equal(createHash('sha256').update(data).digest('hex'),sha256)
    // Standalone downloads include the model. All hosted games share one URL.
    if(file==='celia.glb'){
      const shared=path.join(dest,'models',file+'.gz')
      fs.mkdirSync(path.dirname(shared),{recursive:true})
      if(codeOnly)assert.ok(gunzipSync(fs.readFileSync(shared)).equals(data),'Existing shared model differs')
      else if(name==='cinema')fs.writeFileSync(shared,gzipSync(data))
      else assert.equal(sha256,inventory.cinema.files.find(f=>f.file===file).sha256)
      continue
    }
    const target=path.join(dest,['cinema','town','office'].includes(name)?'':'examples',name,file)
    if(codeOnly&&!/\.(?:html|m?js|css)$/i.test(file)){
      assert.ok(fs.readFileSync(target).equals(data),'Existing asset differs: '+file)
      continue
    }
    fs.mkdirSync(path.dirname(target),{recursive:true})
    if(file==='index.html'&&(name==='town'||requests.includes('celia.glb'))){
      const html=data.toString().replace(/<html\b/i,'<html data-celia="../models/celia.glb.gz"')
      assert.ok(html.includes('data-celia='))
      fs.writeFileSync(target,html)
    }else fs.writeFileSync(target,data)
  }
}
await buildLessons(dest,codeOnly)
// The controller demo imports the shared engine bundle from the portal.
if(sync)await import('../controller/build.mjs')
if(sync)console.log('Updated portal demos',dest)
else {
  for(const file of ['mission-preview.webp','market-preview.webp','islands-preview.webp','beacon-preview.webp','cinema-preview.png','town-preview.png','signal-run-preview.webp','office3d/preview.png','basic/preview.png','basic/index.html','basic/maverick.esm.js']){
    const target=path.join(dest,'examples',file)
    fs.mkdirSync(path.dirname(target),{recursive:true})
    fs.copyFileSync(path.join(portal,'examples',file),target)
  }
  fs.cpSync(path.join(portal,'signal-run'),path.join(dest,'signal-run'),{recursive:true})
  fs.cpSync(path.join(portal,'islands'),path.join(dest,'islands'),{recursive:true})
  fs.cpSync(path.join(portal,'controller'),path.join(dest,'controller'),{recursive:true})
  fs.copyFileSync(path.join(portal,'maverick.esm.js'),path.join(dest,'maverick.esm.js'))
  const page=fs.readFileSync(path.join(portal,'examples.html'),'utf8')
  assert.equal(page.match(/<article class="showcase-card"/g)?.length,12)
  fs.writeFileSync(path.join(dest,'examples.html'),page)
  console.log('Portal overlay',dest)
}
