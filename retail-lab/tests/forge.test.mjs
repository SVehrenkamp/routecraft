import { test } from 'node:test'
import assert from 'node:assert/strict'
import { analyze } from '../lib/forge/analyze.mjs'
import { starter,example,simulate,frameAt,limit } from '../lib/forge/exercise.mjs'

function run(code,profile='slow'){
 const result=analyze(code)
 assert.ok(result.plan,result.error)
 return simulate(result.plan,profile)
}

test('the starter serializes independent reads, then reveals both blocks',()=>{
 const initial=run(starter)
 assert.deepEqual(initial.start,{store:0,page:1000})
 assert.deepEqual(initial.checks,[false,false,false])
 assert.equal(initial.product,1140)
 assert.equal(frameAt(initial,1139),'waiting')
 assert.equal(frameAt(initial,1140),'resolved')
})

test('parallel starts and a parent join still gate the product',()=>{
 const parallel=starter.replace('await resolveLocation','resolveLocation')
 const joined=starter.replace(/const store[^]+?await getPage\(\)/,
  'const [store, page] = await Promise.all([resolveLocation(), getPage()])')
 assert.deepEqual(run(parallel).checks,[true,true,false])
 assert.deepEqual(run(joined).checks,[true,false,false])
 for(const source of [parallel,joined]){
  const result=run(source)
  assert.equal(result.end.page,140)
  assert.equal(result.product,1000)
  assert.equal(frameAt(result,140),'waiting')
 }
})

test('wrapping both blocks or awaiting inside the parent JSX defeats early product reveal',()=>{
 const broad=example.replace('      <Product model={page} />','').replace('        <Delivery store=', '        <Product model={page} /><Delivery store=')
 const awaited=example.replace('store={store}','store={await store}')
 assert.deepEqual(run(broad).checks,[true,true,false])
 assert.deepEqual(run(awaited).checks,[true,false,true])
 assert.equal(run(broad).product,1000)
 assert.equal(run(awaited).product,1000)
})

test('delivery-only Suspense isolates a pending promise, with alternative valid bindings',()=>{
 const renamed=example.replace('const store = resolveLocation()', 'const request = getPage()\n  const area = resolveLocation()')
  .replace('const page = await getPage()', 'const page = await request').replace('store={store}','store={area}')
 for(const source of [example,renamed]){
  const result=run(source)
  assert.deepEqual(result.checks,[true,true,true])
  assert.equal(result.product,140)
  assert.equal(frameAt(result,139),'waiting')
  assert.equal(frameAt(result,140),'pending')
  assert.equal(frameAt(result,1000),'resolved')
  assert.equal(frameAt(run(source,'fast'),140),'resolved')
  assert.equal(frameAt(run(source,'timeout'),1500),'unavailable')
 }
})

test('late store lookup can stream product while still wasting parallelism',()=>{
 const late=example.replace('const store = resolveLocation()','').replace('store={store}','store={resolveLocation()}')
 const result=run(late)
 assert.deepEqual(result.checks,[false,true,true])
 assert.equal(result.product,140)
 assert.equal(result.delivery,1140)
})

test('syntax errors, missing data, unrelated code and invalid fixture wiring give diagnostics',()=>{
 for(const code of [
  starter.slice(0,-1),starter.replace('getPage()','getOther()'),
  example.replace('model={page}','model={store}'),
  example.replace('await getPage()','getPage()'),
  example.replace('store={store}','store={resolveLocation()}'),
  example.replace('fallback={<DeliverySkeleton />}',''),
  example.replace('<Delivery store={store} />','{/* <Delivery store={store} /> */}'),
  example.replace("'./store'","'./unavailable'"),
  'globalThis.__forgeRan = true', ' '.repeat(limit+1)
 ]){
  const result=analyze(code)
  assert.ok(result.error&&result.line,code)
  assert.equal(result.plan,undefined)
 }
 assert.equal(globalThis.__forgeRan,undefined)
})
