import {test} from 'node:test'
import assert from 'node:assert/strict'
import {workshopRuntime} from './workshop-runtime.mjs'
import Sequence from '../retail-lab/migration/course-contract.cjs'

const report=()=>({
 format:'routecraft-summit-1',implementation:'workspace',completedAt:'2026-12-16T18:30:00Z',
 sourceDigest:'b'.repeat(64),metrics:{reads:1,locations:1,pagesMs:1070,productMs:190,deliveryMs:1030},
 checks:Sequence.summit.gates.map(([id])=>({id,passed:true}))
})

test('a workspace snapshot can show failures but never merges or admits invalid gates',()=>{
 const {receipt}=Sequence.summit
 const failed=report()
 failed.checks[0].passed=false
 failed.metrics.productMs=null
 assert.equal(receipt(failed).checks[0].passed,false)
 for(const mutate of [
  r=>r.format='legacy',r=>r.implementation='reference',r=>r.sourceDigest='short',
  r=>r.metrics.productMs=1100,r=>r.metrics.reads=2,r=>r.metrics.pagesMs='90',
  r=>r.checks[0].passed='true',r=>r.checks[1]=r.checks[2],r=>r.checks.pop()
 ]){
  const r=report()
  mutate(r)
  assert.throws(()=>receipt(r),/workspace report/)
 }
})

test('a damaged backup cannot award a defense or discard saved prose',()=>{
 const run=workshopRuntime()
 const data={format:'routecraft-2',state:{schemaVersion:2,completed:[],summit:{
  sealed:true,reviewed:true,report:{},architecture:'<script>untrusted draft</script>'
 }}}
 const restored=workshopRuntime(null,{current:JSON.stringify(data)})
 assert.equal(restored('recovered'),true)
 assert.equal(restored('S.summit.sealed'),false)
 assert.match(restored("Summit.view('design')"),/&lt;script&gt;untrusted draft/)
 assert.equal(run('S.completed.length'),0)
 for(const p of ['design','build','validate','defend'])assert.doesNotMatch(run("Summit.view('"+p+"')"),/undefined|NaN/)
})

test('replacing the evidence retires old citations and preserves the argument',()=>{
 const run=workshopRuntime()
 const r=report()
 r.checks[2].passed=false
 run("Object.assign(S.summit,{sealed:true,reviewed:true,commerce:'Original reasoning',commerceGate:'privacy'})")
 run('Summit.importReport(S.summit,'+JSON.stringify(r)+')')
 assert.equal(run('S.summit.commerceGate'),undefined)
 assert.equal(run('S.summit.sealed||S.summit.reviewed'),false)
 assert.match(run('Summit.packet(S.summit)'),/FAIL · Protect request data/)
 assert.match(run('Summit.packet(S.summit)'),/Original reasoning/)
})
