import { test } from 'node:test'
import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { openCodeProject } from '../code-project.mjs'

globalThis.crypto ??= webcrypto
const missing=()=>Object.assign(new Error('missing'),{name:'NotFoundError'})
const denied=()=>Object.assign(new Error('permission denied'),{name:'NotAllowedError'})
function project({directoryError,entriesError,fileError}={}) {
  const bytes=new TextEncoder().encode(JSON.stringify({schemaVersion:1,projectId:'test',resources:[]}))
  const empty={async *entries() { if(entriesError) throw entriesError; }, async getDirectoryHandle(){throw missing()}, async getFileHandle(){throw fileError??missing()}}
  const src={...empty,async getDirectoryHandle(name){if(name==='game'&&directoryError) throw directoryError; if(name==='game') return empty; throw missing()}}
  return {async getDirectoryHandle(name){if(name==='src') return src; throw missing()},
    async getFileHandle(name){if(name!=='maverick.project.json') throw missing(); return {async getFile(){return {async arrayBuffer(){return bytes.buffer}}}}}}
}
test('missing optional folders and files do not prevent opening a project',async()=>{
  assert.deepEqual((await openCodeProject(project())).codePaths,[])
})
test('source directory, enumeration and file failures preserve their cause and path',async()=>{
  for(const [options,pattern] of [[{directoryError:denied()},/src\/game: unable to open/],[{entriesError:denied()},/src\/game: unable to enumerate/],[{fileError:denied()},/src\/main\.ts: unable to read/]]) {
    await assert.rejects(openCodeProject(project(options)),error=>{assert.match(error.message,pattern); assert.equal(error.cause.name,'NotAllowedError'); return true})
  }
})
