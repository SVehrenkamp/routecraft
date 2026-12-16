import test from 'node:test'
import assert from 'node:assert/strict'
import { createSnapshot } from '../migration/reference/context.mjs'
import { projectPage } from '../migration/reference/model.mjs'
import { createSnapshot as starterSnapshot } from '../migration/starter/context.mjs'
import { projectPage as starterProjection } from '../migration/starter/model.mjs'
import { assessContext,assessModel } from '../migration/assess.mjs'
import { deliveryFor } from '../lib/migration/policy.mjs'

test('the reference context satisfies the declared cookie and visitor policy',async()=>{
 const results=await assessContext(createSnapshot)
 assert.deepEqual(results.filter(result=>!result.passed),[])
})
test('the reference projection rejects broken contracts and omits private data',async()=>{
 const results=await assessModel(projectPage)
 assert.deepEqual(results.filter(result=>!result.passed),[])
})
test('the assessments reject the deliberately incomplete starters',async()=>{
 const results=[...await assessContext(starterSnapshot),...await assessModel(starterProjection)]
 assert.equal(results.every(result=>!result.passed),true)
})
test('delivery uses the session SDD hint without overwriting the preferred store',()=>{
 assert.equal(deliveryFor({preferredStoreId:'store-north',sddStoreId:'store-west'}).storeId,'store-west')
 assert.equal(deliveryFor({preferredStoreId:'store-north',sddStoreId:null}).storeId,'store-north')
 assert.equal(deliveryFor({preferredStoreId:'unknown'}).status,'unresolved')
})
