import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeCache } from '../lib/forge/cache-analysis.mjs'
import { examples,replay,solution,starter } from '../lib/forge/cache-exercise.mjs'
import { limit } from '../lib/forge/exercise.mjs'

const products={
 atlas:{north:{name:'Atlas Jacket',price:89},south:{name:'Atlas Jacket',price:94}},
 alpine:{north:{name:'Alpine Parka',price:129}}
}
function run(code,memberFirst){
 const {plan,error}=analyzeCache(code)
 assert.ok(plan,error)
 return replay(plan,products,memberFirst)
}

test('the starter leaks the first shopper to the second in both directions',()=>{
 for(const reverse of [false,true]){
  const {rows,wrong,checks,reads}=run(starter,reverse)
  assert.equal(reads,2)
  assert.equal(wrong,6)
  assert.deepEqual(checks,[false,false,false])
  assert.deepEqual(rows[1].actual,rows[0].expected)
  assert.deepEqual(rows[1].differences,['Visitor','Preferred','Delivery store'])
  assert.equal(rows[1].owner,1)
  assert.equal(rows[1].outcome,'Hit')
 }
})

test('visitor partitioning can reuse yesterday’s store for a returning member',()=>{
 const {rows,privateParts}=run(examples[1][1])
 assert.equal(rows[2].owner,2)
 assert.equal(rows[2].expected['Delivery store'],'south')
 assert.equal(rows[2].actual['Delivery store'],'east')
 assert(privateParts.includes('key · visitor.id'))
 assert.equal(rows[3].outcome,'Miss')
})

test('late JSX overrides hide the leak but never pass the retention check',()=>{
 const code=starter.replace('[sku]','[sku, market]').replace('visitor={visitor} store={store}\n      {...data}', '{...data} visitor={visitor} store={store}')
 const result=run(code)
 assert.equal(result.wrong,0)
 assert.deepEqual(result.checks,[false,true,true])
 assert.equal(result.privateParts.length,2)
})

test('bypass and incomplete public keys fail for different reasons',()=>{
 const bypass=run(examples[2][1])
 assert.equal(bypass.wrong,0)
 assert.equal(bypass.reads,8)
 assert.deepEqual(bypass.checks,[true,false,false])
 const publicOnly=run(examples[3][1])
 assert.equal(publicOnly.wrong,2)
 assert.equal(publicOnly.rows[5].actual.Product,'Atlas Jacket · $89')
 assert.equal(publicOnly.rows[5].expected.Product,'Atlas Jacket · $94')
 assert.equal(run(solution.replace('[sku, market]','[market]')).rows[6].catalogIssue,true)
})

test('only public keys and payloads are eligible across markets, sessions and ID rotation',()=>{
 for(const source of [solution,solution.replace('[sku, market]','[market, sku]')]){
  const {rows,reads,wrong,checks,privateParts}=run(source)
  assert.equal(reads,3)
  assert.equal(wrong,0)
  assert.deepEqual(checks,[true,true,true])
  assert.deepEqual(privateParts,[])
  assert.deepEqual(rows.map(r=>r.owner),[1,1,1,1,1,6,7,6])
  assert.equal(rows[3].actual.Visitor,'rotated · cookie')
  assert.equal(rows[4].actual.Visitor,'request-5 · request')
  assert.equal(rows[4].actual['Delivery store'],'none')
  assert.equal(rows[1].actual.Visitor,'account-b · account')
 }
 for(const part of ['visitor','visitor.id','store','store.id']){
  const result=run(solution.replace('[sku, market]','[sku, market, '+part+']'))
  assert.equal(result.checks[0],false)
  assert(result.reads>3)
 }
})

test('unsupported drafts cannot change the API or execute arbitrary code',()=>{
 for(const source of [
  'x'.repeat(limit+1),starter.slice(0,-2),'globalThis.cacheDraftExecuted = true',
  starter.replace('[sku]','[sku, sku]'),starter.replace('[sku]','[...cookies()]'),
  starter.replace('await cookies()','cookies()'),starter.replace('await resolveStore(visitor)','null'),
  starter.replace('readPage(sku, market)','readPage(sku, visitor)'),
  starter.replace('    visitor,','    extra: visitor,'),
  solution.replace('visitor={visitor}',''),solution.replace('{...data}','{...visitor}'),
  starter.replace('next/headers','./other')
 ]){
  const result=analyzeCache(source)
  assert.ok(result.error&&result.line)
  assert.equal(result.plan,undefined)
 }
 assert.equal(globalThis.cacheDraftExecuted,undefined)
})
