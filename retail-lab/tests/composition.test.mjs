import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from '../lib/fixture.mjs'
import { normalize,normalizeComposition } from '../lib/page-contract.mjs'
import { composeDocument,defaults,moveBlock,order,parseOptions } from '../lib/migration/composition.mjs'

const doc=release=>composeDocument(fixture('atlas').data,{release,order})
test('the page API controls order and the application owns the slot renderers',()=>{
 const layout=moveBlock(order,'shipping',-3)
 const raw=composeDocument(fixture('atlas').data,{order:layout,release:'current'})
 raw.blocks[0].url='/unapproved'
 const model=normalizeComposition(raw,'atlas')
 assert.equal(layout[0],'shipping')
 assert.deepEqual(model.blocks.map(b=>b.id),layout)
 assert.deepEqual(model.blocks[0],{id:'shipping',kind:'delivery'})
 assert(!JSON.stringify(model).includes('unusedCopy'))
 assert.throws(()=>normalize(raw,'atlas'),'Other exercises must not accept these slots')
 assert.equal(order[0],'primary')
})

test('only known permutations and renderer options can enter the lab',()=>{
 const query={...defaults,order:order.join(',')}
 assert.deepEqual(parseOptions(query),{...defaults,order})
 for(const invalid of [null,order,order.slice(1).join(','),'primary,details,purchase,perk,perk','../file']){
  assert.equal(parseOptions({...query,order:invalid}),null)
 }
 assert.equal(parseOptions({...query,scenario:'injected'}),null)
 assert.throws(()=>composeDocument(fixture('atlas').data,{order,release:'custom'}))
})

test('optional rollout keeps working blocks, broken releases fail closed',()=>{
 const safe=normalizeComposition(doc('optional'),'atlas')
 assert.deepEqual(safe.warnings,['unsupported-optional-campaign'])
 assert.deepEqual(safe.blocks.map(b=>b.id),order)
 for(const release of ['missing','schema','duplicate'])assert.throws(()=>normalizeComposition(doc(release),'atlas'))
 const raw=doc('current')
 raw.blocks.push({id:'second',kind:'delivery'})
 assert.throws(()=>normalizeComposition(raw,'atlas'))
})
