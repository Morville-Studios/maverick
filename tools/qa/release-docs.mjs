import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {inspectGuideLinks} from './npm-boundary.mjs'

// Run against both the local tarball install and the clean public registry install.
export function installedGuides(root,{name,version,files}){
  const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'))
  assert.equal(pkg.name,name)
  assert.equal(pkg.version,version)
  for(const file of ['README.md','docs/AI-GUIDE.md','docs/DEVICE-SCORE.md','docs/HANDOFF-200.md','docs/HANDOFF-audio-life.md','docs/HANDOFF-gpu.md'])
    assert(files.includes(file),'Missing installed guide '+file)
  return files.filter(file=>file.endsWith('.md')).flatMap(file=>{
    const text=readFileSync(join(root,file),'utf8')
    assert(text.trim(),'Empty installed guide '+file)
    inspectGuideLinks(file,text,files)
    return inspectGuide(file,text,pkg)
  })
}

// Validate against the installed map as well as the committed release baseline.
// Older changelog sections and dated migration examples have their own versions.
export function publicEntries(pkg,files,expected){
  const entries=Object.entries(pkg.exports)
  assert.deepEqual(entries.map(([key])=>pkg.name+key.slice(1)).sort(),Object.keys(expected).sort(),
    'Public entry inventory differs from the installed API checks')
  for(const [key,entry] of entries){
    for(const mode of ['import','require']){
      const target=entry[mode]
      const types=target?.types??entry.types
      assert.match(types,/^\.\/.+\.d\.[cm]?ts$/,key+' '+mode+' declaration')
      for(const file of [types,target?.default??target]){
        assert.ok(file?.startsWith('./')&&files.includes(file.slice(2)),key+' '+mode+' missing '+file)
      }
    }
  }
}

export function inspectGuide(file,text,pkg){
  const label=version=>assert.equal(version,pkg.version,'Stale release label in '+file)
  if(file==='CHANGELOG.md'){
    label(text.match(/^## (\d+\.\d+\.\d+)\b/m)?.[1])
    text=text.split(/^## /m)[1]
  }
  const pins=[...text.matchAll(/@morvillestudios\/maverick@([\w.+^-]+)/g)]
  if(['README.md','docs/USAGE.md','docs/HANDOFF-200.md','docs/engineering/npm-release.md',
    'docs/tutorial/01-quick-start.html'].includes(file)){
    assert.ok(pins.length,'Missing install pin in '+file)
  }
  for(const [,version] of pins)label(version)
  if(file==='README.md')label(text.match(/These examples target \[([\d.]+)\]/)?.[1])
  if(file==='docs/AI-GUIDE.md')label(text.match(/For the ([\d.]+) release/)?.[1])
  if(file==='docs/USAGE.md')label(text.match(/This guide targets (\d+\.\d+\.\d+)/)?.[1])
  if(file==='docs/HANDOFF-200.md')label(text.match(/^# Maverick ([\d.]+) developer handoff/)?.[1])
  if(file==='docs/engineering/npm-release.md')label(text.match(/source version for this release is (\d+\.\d+\.\d+)/)?.[1])
  if(file.startsWith('docs/tutorial/')){
    const versions=[...text.matchAll(/(?:class="(?:hero-eyebrow|version-pill)">|Maverick Game Engine™ )v(\d+\.\d+\.\d+)/g)]
    assert.ok(versions.length,'Missing tutorial release label in '+file)
    for(const [,version] of versions)label(version)
  }
  for(const [,entry] of text.matchAll(/(?:\bfrom\s*|\b(?:import|require)\s*\(?\s*)['"](@morvillestudios\/maverick[^'"]*)['"]/g)){
    assert.ok(Object.hasOwn(pkg.exports,'.'+entry.slice(pkg.name.length)),file+' unknown public entry '+entry)
  }
  // Compile named imports in a dedicated file without running example game logic.
  const imports=[]
  for(const [,body,entry] of text.matchAll(/import\s+(?:type\s+)?\{([^{}]*)\}\s*from\s*['"](@morvillestudios\/maverick[^'"]*)['"]/g)){
    for(const item of body.split(',')){
      const name=item.trim().replace(/^type\s+/,'').split(/\s+as\s+/)[0]
      if(!name)continue
      assert.match(name,/^[\w$]+$/,file+' public import')
      imports.push("import type {"+name+" as Guide_"+entry.replace(/\W/g,'_')+"_"+name+"} from '"+entry+"'")
    }
  }
  return imports
}
