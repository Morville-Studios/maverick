import test from 'node:test'
import assert from 'node:assert/strict'
import {layoutScreenText,screenTextRuns,snapshotScreenImage} from '../dist/index.js'

const measure=s=>Array.from(s).length
const layout=(text,options={},width=5,height=2)=>layoutScreenText(text,width,height,
  {lineHeight:1,overflow:'ellipsis',...options},measure)
const rows=result=>result.lines.map(l=>l.text)
test('captions reserve vertical space and show omitted explicit rows',()=>{
  const result=layout('ABCDEF\nB\nC',{wrap:false,align:'right'})
  assert.deepEqual(rows(result),['ABCD…','B…'])
  assert.equal(result.truncated,true)
  assert.equal(result.lines[1].x,3)
  assert.equal(result.lines[1].y,1.5)
  assert.equal(layout('ok',{},2,.5).lines.length,0)
  assert.equal(layout('ok',{},2,.5).truncated,true)
  assert.throws(()=>layout('',{lineHeight:0}),/layout/)
})
test('long labels wrap at grapheme boundaries and truncate only the affected rows',()=>{
  assert.deepEqual(rows(layout('夕焼け空です',{align:'center'},3)),['夕焼け','空です'])
  assert.deepEqual(rows(layout('🇯🇵a',{},1)),['…','a'])
  assert.deepEqual(rows(layout('a bc d ef g',{},4)),['a bc','d e…'])
  assert.deepEqual(rows(layout('abcde',{wrap:false,overflow:'clip'},2)),['abcde'])
})

test('ticker runs retain complete graphemes within caller limits',()=>{
  const unit='e\u0301🇯🇵東京👨‍👩‍👧‍👦'
  const text=unit.repeat(820)
  const runs=screenTextRuns(text,measure,{maxWidth:12,maxGraphemes:6})
  assert.equal(runs.map(run=>run.text).join(''),text)
  assert.ok(runs.every(run=>run.width<=12&&run.width===measure(run.text)))
  const glyphs=value=>Array.from(new Intl.Segmenter().segment(value),part=>part.segment)
  assert.deepEqual(runs.flatMap(run=>glyphs(run.text)),glyphs(text))
  assert.deepEqual(screenTextRuns('',measure),[])
  assert.throws(()=>screenTextRuns('a',measure,{maxGraphemes:0}),RangeError)
  assert.throws(()=>screenTextRuns('a',()=>NaN),RangeError)
  assert.throws(()=>screenTextRuns('🇯🇵',measure,{maxWidth:1}),RangeError)
})

test('image snapshots release cancelled transfers and preserve successful ownership',async t=>{
  const saved=Object.getOwnPropertyDescriptor(globalThis,'createImageBitmap')
  t.after(()=>{if(saved)Object.defineProperty(globalThis,'createImageBitmap',saved)
    else delete globalThis.createImageBitmap})
  let closed=0,created=0
  globalThis.createImageBitmap=async()=>{created++;return {close(){closed++}}}
  const controller=new AbortController()
  const success=await snapshotScreenImage({})
  assert.equal(closed,0)
  success.close()
  const pending=snapshotScreenImage({},controller.signal)
  controller.abort()
  await assert.rejects(pending,{name:'AbortError'})
  await assert.rejects(snapshotScreenImage({},controller.signal),{name:'AbortError'})
  assert.equal(created,2)
  assert.equal(closed,2)
})
