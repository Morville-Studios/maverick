import test from 'node:test'
import assert from 'node:assert/strict'
import {layoutScreenText} from '../dist/index.js'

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
