import { preview } from 'vite'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import {snapshot,followUp} from './qa-disk.mjs'
import fs from 'node:fs'
const server=await preview({preview:{host:'127.0.0.1',port:5197,strictPort:true}})
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1540,height:1024}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('dialog',d=>d.accept())
 p.setDefaultTimeout(90000)
 await p.goto('http://127.0.0.1:5197/')
 await followUp(p)
 const ready=()=>p.getByText('Maverick 3D',{exact:true}).waitFor()
 await ready()
 const click=name=>p.getByRole('button',{name,exact:true}).click()
 const cinema=p.locator('.cinematic-controls')
 await cinema.locator('summary').click()
 await cinema.getByRole('button',{name:'Dusk'}).click()
 await p.getByLabel('Close-up materials').check()
 await p.getByLabel('Halation',{exact:true}).press('ArrowRight')
 await p.getByLabel('Second camera',{exact:true}).selectOption('Leo close-up')
 await click('Right keys')
 await p.getByLabel('Shading',{exact:true}).selectOption('cel')
 await p.getByLabel('Exposure EV',{exact:true}).press('ArrowRight')
 await ready()
 fs.mkdirSync('.artifacts',{recursive:true})
 await p.screenshot({path:'.artifacts/lighting.jpg'})
 const saved=await snapshot(p,true)
 assert.equal(saved.shots[0].cinema.lamp,6)
 assert.equal(saved.shots[0].cinema.detail,true)
 assert.equal(saved.shots[0].cinema.halation,.05)
 assert.equal(saved.shots[0].right.cinema.look,'cel')
 assert.equal(saved.shots[0].right.cinema.exposure,.1)
 await ready()
 assert.deepEqual(errors,[])
 console.log('Cinemo production editor saved and reopened two independent looks')
}finally{await browser.close();await server.close()}
