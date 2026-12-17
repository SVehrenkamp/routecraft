import test from 'node:test'
import assert from 'node:assert/strict'
import { defaults,median,summarize,validPair } from '../lib/performance/settings.mjs'
import { createFixtureServer } from '../lib/fixture-server.mjs'

test('the benchmark accepts only bounded presets and a fixed router order',()=>{
 const pair={...defaults,first:'pages'}
 assert.equal(validPair(pair),true)
 assert.equal(validPair({...pair,first:'app',network:'edge',repeats:'5'}),true)
 for(const value of [null,defaults,{...pair,first:'bad'},{...pair,repeats:'100'},{...pair,network:'constructor'},
  {...pair,url:'other'},{...pair,scenario:['slow']},{...pair,catalog:'shared'}])assert.equal(validPair(value),false)
})

test('medians retain zero transfer, reject missing paints and report App minus Pages',()=>{
 assert.equal(median([5,0,8]),5)
 assert.equal(median([]),null)
 const rows=summarize([800,1000,910].map((product,i)=>({
  pages:{product,transfer:0,lcp:i?0:null},app:{product:200,transfer:0,lcp:300}
 })))
 assert.equal(rows.find(r=>r.key==='product').delta,-710)
 assert.equal(rows.find(r=>r.key==='transfer').delta,0)
 assert.equal(rows.find(r=>r.key==='lcp').delta,null)
})

test('each benchmark scope owns its public cache and a hit still respects the location dependency',async t=>{
 const server=createFixtureServer()
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const base='http://127.0.0.1:'+server.address().port+'/migration/'
 async function read(run,benchmark,contract='independent'){
  const response=await fetch(base+'page',{method:'POST',body:JSON.stringify({run,benchmark,contract,sku:'atlas'})})
  await response.text()
  const trace=await (await fetch(base+'runs/'+run)).json()
  return [response.status,trace.events[0].cache]
 }
 const scope='a'.repeat(32)
 assert.deepEqual(await read('first',scope),[200,'miss'])
 assert.deepEqual(await read('blocked',scope,'coupled'),[503,undefined])
 assert.deepEqual(await read('second',scope),[200,'hit'])
 assert.deepEqual(await read('third','b'.repeat(32)),[200,'miss'])
 assert.deepEqual(await read('ordinary',undefined),[200,undefined])
})
