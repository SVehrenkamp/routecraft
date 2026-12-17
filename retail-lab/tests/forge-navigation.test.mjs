import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeNavigation } from '../lib/forge/navigation-analysis.mjs'
import { checks,journeyChecks,keyed,refreshed,solution,starter } from '../lib/forge/navigation-exercise.mjs'
import { limit } from '../lib/forge/exercise.mjs'

const plan=source=>analyzeNavigation(source).plan
test('navigation exercises distinguish state ownership, store refresh and tag expiry',()=>{
 assert.deepEqual(checks(plan(starter)),[false,false,false])
 assert.deepEqual(checks(plan(keyed)),[true,false,false])
 assert.deepEqual(checks(plan(refreshed)),[true,true,false])
 assert.deepEqual(checks(plan(solution)),[true,true,true])
 const noRefresh=plan(solution.replace('await expireProduct(sku)\n    router.refresh()', 'await expireProduct(sku)'))
 assert(noRefresh.expire&&!noRefresh.priceRefresh&&!checks(noRefresh)[2])
 assert.deepEqual(plan(solution).lines,[21,11,16])
})
test('navigation parser handles formatted edits and every supported combination',()=>{
 for(const base of [starter,keyed])for(const store of [true,false])for(const expire of [true,false])for(const refresh of [true,false]){
  const source='// experiment\n'+base.replace('    router.refresh()',[
   expire?'    await expireProduct(sku);':'',refresh?'    router.refresh();':''
  ].join('\n')).replace('await writeStore(store)',store?'await writeStore(store); router.refresh();':'await writeStore(store)')
  const result=plan(source)
  assert.deepEqual([result.keyed,result.storeRefresh,result.expire,result.priceRefresh],[base===keyed,store,expire,refresh])
 }
})
test('rejects unsafe or unmodeled navigation drafts with diagnostics',()=>{
 for(const draft of [
  solution.replace('key={sku}','key={store}'),solution.replace('key={sku}','key={sku} key={sku}'),
  solution.replace('await writeStore','writeStore'),solution.replace('writeStore(store)','writeStore(other)'),
  solution.replace('store) {','store) { router.refresh();'),solution.replace('publishPrice(sku)','publishPrice("atlas")'),
  solution.replace('await expireProduct','router.refresh(); await expireProduct'),
  solution.replace('await expireProduct','expireProduct'),solution.replace('router.refresh()','location.reload()'),
  solution.replace('use client','use server'),solution.replace('./store','./other'),solution+'\nrun()',
  solution.replace('sku={sku}', 'sku={getSku()}'),solution.slice(0,-2),' '.repeat(limit+1),null
 ]){
  const result=analyzeNavigation(draft)
  assert(result.error&&result.line>0&&!result.plan)
 }
})
test('history proof needs observed changes, a new public read and matching SKU',()=>{
 const change={layout:'Kept',picker:'Kept',locations:1,reads:0,stalePrice:false}
 const row=(action,extra={})=>({action,sku:'atlas',change,...extra})
 const events=[
  row('Pick size',{sku:'alpine',size:'M',saved:'alpine'}),
  row('Product link',{size:'',saved:'alpine',change:{...change,picker:'New'}}),
  row('Store cookie',{cookie:'store-west'}),row('Refresh',{store:'store-west'}),
  row('Back'),row('Publish',{origin:2}),row('Expire tag'),row('Refresh',{revision:2,change:{...change,reads:1}})
 ].map((event,i)=>({...event,number:i+1}))
 const proof=()=>journeyChecks(events).map(item=>item.event)
 assert.deepEqual(proof(),[2,4,5,8])
 events[1].size='M'
 events[3].store='store-north'
 events[6].sku='alpine'
 assert.deepEqual(proof(),[undefined,undefined,5,undefined])
 events[6].sku='atlas'
 events[7].change.reads=0
 assert.equal(proof()[3],undefined)
})
