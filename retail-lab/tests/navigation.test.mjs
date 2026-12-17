import test from 'node:test'
import assert from 'node:assert/strict'
import { compareVisit,navTag } from '../lib/migration/navigation.mjs'
import { navigationFixture } from '../lib/migration/navigation-fixture.mjs'

test('navigation tracks public revisions per SKU and run, separately from page renders and delivery',()=>{
 const run='a'.repeat(32),other='b'.repeat(32),inspect=navigationFixture()
 const visit=(action,sku='atlas',id=run)=>inspect({action,sku,run:id})
 assert.equal(visit('observe'),null)
 assert.equal(visit('start','atlas','bad'),null)
 visit('start')
 visit('start','alpine',other)
 visit('render')
 assert.equal(visit('public').product.price,89)
 assert.equal(visit('public','alpine').product.price,129)
 visit('location')
 visit('publish','alpine')
 assert.deepEqual(visit('observe'),{revision:1,reads:1,total:2,renders:1,locations:1})
 assert.equal(visit('public','alpine').product.price,130)
 assert.equal(visit('observe','alpine',other).total,0)
 assert.equal(visit('observe','alpine',other).revision,1)
 assert.equal(visit('public','constructor'),null)
 assert.notEqual(navTag(run,'atlas'),navTag(run,'alpine'))
 assert.notEqual(navTag(run,'atlas'),navTag(other,'atlas'))
})

test('a restored server result and a remounted picker are independent observations',()=>{
 const old={layout:'shared',picker:'alpine',render:2,renders:2,total:2,locations:2}
 const back={...old,render:1,picker:'atlas',store:'store-north',cookie:'store-west',revision:1,origin:2,cache:'Miss'}
 const visit=compareVisit(old,back)
 assert.equal(visit.outcome,'Restored view')
 assert.equal(visit.layout,'Kept')
 assert.equal(visit.picker,'New')
 assert.equal(visit.staleStore,true)
 assert.equal(visit.stalePrice,true)
 assert.equal(visit.reads+visit.locations+visit.renders,0)
 assert.notEqual(visit.cache,'Miss')
 assert.equal(compareVisit(back,old).outcome,'Restored view')
})

test('a refreshed route can reuse cached data and preserve both client identities',()=>{
 const old={layout:'a',picker:'b',render:2,renders:2,total:2,locations:2}
 const visit=compareVisit(old,{...old,render:3,renders:3,locations:3,cache:'Hit'})
 assert.equal(visit.outcome,'Server render')
 assert.equal(visit.cache,'Hit')
 assert.deepEqual([visit.renders,visit.reads,visit.locations],[1,0,1])
 assert.equal(visit.picker,'Kept')
 assert.equal(visit.layout,'Kept')
})
