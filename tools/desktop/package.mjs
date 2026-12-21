import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'

const [name,app,depot]=process.argv.slice(2)
const games=['circus','kungfu','office','town','cinema']
assert.ok(games.includes(name),'Choose circus, kungfu, office, town or cinema')
if(app||depot)for(const id of [app,depot])assert.match(id??'',/^[1-9]\d{0,9}$/)
const exportsDir=path.resolve('.artifacts/spatial')
const {files}=JSON.parse(fs.readFileSync(path.join(exportsDir,'inventory.json')))[name]
const output=path.resolve('.artifacts/desktop',name)
fs.mkdirSync(output,{recursive:true})
const work=fs.mkdtempSync(path.join(output,'build-'))
const exe=path.join(work,'content',name+'.exe')
for(const {file,sha256} of files){
  assert.ok(file.split('/').every(part=>/^[\w.-]+$/.test(part)&&!part.startsWith('.')))
  const bytes=fs.readFileSync(path.join(exportsDir,name,file))
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha256,'Re-run audit for '+file)
  const target=path.join(work,'public',file)
  fs.mkdirSync(path.dirname(target),{recursive:true})
  fs.writeFileSync(target,bytes)
}
fs.copyFileSync('tools/desktop/launcher.go',path.join(work,'main.go'))
fs.mkdirSync(path.dirname(exe))
execFileSync('go',['build','-trimpath','-ldflags','-X main.title='+name+' -X main.port='+(49370+games.indexOf(name)),'-o',exe,'main.go'],
  {cwd:work,env:{...process.env,GOOS:'windows',GOARCH:'amd64',CGO_ENABLED:'0',GOPROXY:'off'},stdio:'inherit'})
if(process.platform==='win32')execFileSync(exe,['--probe'],{stdio:'inherit'})
if(app && depot){
  const script=`"AppBuild"
{
  "AppID" "${app}"
  "Desc" "${name} Windows x64 preview"
  "Preview" "1"
  "ContentRoot" "content"
  "BuildOutput" "logs"
  "Depots"
  {
    "${depot}"
    {
      "FileMapping"
      {
        "LocalPath" "${name}.exe"
        "DepotPath" "."
      }
    }
  }
}
`
  fs.writeFileSync(path.join(work,'preview.vdf'),script)
}
console.log(exe)
