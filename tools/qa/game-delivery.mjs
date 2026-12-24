// Run after npm pack. Tests only the installed archive and a disposable game.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {build} from 'vite'
import {verifyDelivery} from './delivery-browser.mjs'

const archive=path.resolve(process.argv[2])
fs.mkdirSync('.artifacts',{recursive:true})
const cwd=fs.mkdtempSync(path.resolve('.artifacts/delivery-'))
fs.writeFileSync(path.join(cwd,'package.json'),'{"private":true,"type":"module"}')
const npm=process.env.npm_execpath??path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js')
const run=(...args)=>execFileSync(process.execPath,args,{cwd,stdio:'inherit'})
const install=['install','--offline','--ignore-scripts','--no-audit','--no-fund',archive]
if(fs.existsSync(npm))run(npm,...install)
else execFileSync('npm',install,{cwd,stdio:'inherit'})
const pkg=path.join(cwd,'node_modules/@morvillestudios/maverick')
const cli=path.join(pkg,JSON.parse(fs.readFileSync(path.join(pkg,'package.json'))).bin['maverick-deliver'])
fs.writeFileSync(path.join(cwd,'index.html'),`<!doctype html>
<meta name="viewport" content="width=device-width,initial-scale=1"><body>
<canvas tabindex="0"></canvas><script type="module">
import { Game, SaveManager } from '@morvillestudios/maverick'
const store=new SaveManager('delivery-qa')
class Probe extends Game{
  frames=0
  keys=0
  touches=0
  visits=0
  onReady(){
    this.visits=(store.load('session')?.data??0)+1
    store.save('session',this.visits)
    this.Sounds.setBusVolume('master',.42)
  }
  onDisengaged(){}
  onKeyDown(){this.keys++}
  onUpdate(){if(this.Input.ActiveTouches.length)this.touches++}
  onDraw(){
    this.Viewport.clear()
    this.Viewport.drawRect(0,0,300,160,'#00ff00')
    this.frames++
  }
}
window.game=new Probe({name:'Delivery Probe',autoResumeOnFocus:true,viewport:{width:300,height:160}})
game.mount(document.querySelector('canvas')).focus()
document.addEventListener('visibilitychange',()=>{if(document.hidden)game.hiddenPause=game.IsPaused})
</script></body>`)
await build({configFile:false,base:'./',root:cwd,publicDir:false,build:{target:'es2022'}})
run(cli,'probe','dist','out')
for(const [platform,file,magic] of [['windows','probe.exe','4d5a'],['linux','probe','7f454c46']]){
  const exe=path.join(cwd,'out',platform,'content',file)
  assert.equal(fs.readFileSync(exe).toString('hex',0,magic.length/2),magic)
  run(cli,'probe','dist',platform,platform,'100001','100002')
  const preview=fs.readFileSync(path.join(cwd,platform,'preview.vdf'),'utf8')
  assert.ok(preview.includes('"Preview" "1"')&&preview.includes('"LocalPath" "'+file+'"'))
}
console.log('Built game in',cwd)
await verifyDelivery(path.join(cwd,'out'))
