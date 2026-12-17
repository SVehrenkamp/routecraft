import assert from 'node:assert/strict'
import test from 'node:test'
import { cacheCatalog } from '../lib/migration/cache-fixture.mjs'
import { compareKey,profiles,defaultSelection,validSelection,validLab,catalogTag } from '../lib/migration/cache-policy.mjs'

test('the cache exercise admits only bounded product and session dimensions',()=>{
 for(const profile of Object.values(profiles))assert(validSelection({...defaultSelection,...profile}))
 for(const key of Object.keys(defaultSelection))assert(!validSelection({...defaultSelection,[key]:'unknown'}))
 for(const id of ['','__proto__','lab-visitor','a'.repeat(33)])assert(!validLab(id))
})
test('catalog reads, publications and tags stay scoped to a run and market',()=>{
 const catalog=cacheCatalog(),north={lab:'a'.repeat(32),market:'north'}
 const south={...north,market:'south'},other={...north,lab:'b'.repeat(32)}
 assert.equal(catalog('observe',north),null)
 catalog('start',north);catalog('start',other)
 assert.deepEqual(catalog('observe',north),{revision:1,reads:0})
 assert.equal(catalog('public',north).product.price,89)
 assert.deepEqual(catalog('publish',north),{revision:2,reads:1})
 assert.equal(catalog('public',north).product.price,90)
 assert.equal(catalog('public',south).product.price,94)
 assert.equal(catalog('public',other).product.price,89)
 assert.notEqual(catalogTag(north.lab,'north'),catalogTag(north.lab,'south'))
 assert.notEqual(catalogTag(north.lab,'north'),catalogTag(other.lab,'north'))
 assert.equal(catalog('publish',{...north,market:'constructor'}),null)
})
test('a private read cannot introduce delivery or identity into the next public document',()=>{
 const catalog=cacheCatalog(),input={lab:'c'.repeat(32),market:'north',store:'store-west',visitor:'lab-secret'}
 catalog('start',input)
 assert.deepEqual(catalog('mixed',input).delivery,{store:'store-west'})
 const page=catalog('public',input)
 assert(!('delivery' in page))
 assert.doesNotMatch(JSON.stringify(page),/store-west|lab-secret/)
})
test('key replay distinguishes session conflicts from omitted market dimensions',()=>{
 const guest={market:'north',store:'store-west',persona:'anonymous'}
 const member={...guest,store:'store-east',persona:'member'}
 const south={...guest,market:'south'}
 assert.equal(compareKey([guest,member],'mixed').conflict,guest)
 assert.equal(compareKey([guest,{...guest,persona:'member'}],'mixed').conflict,undefined)
 assert.equal(compareKey([guest,south],'mixed').conflict,undefined)
 assert.equal(compareKey([guest,south],'sku').conflict,guest)
 assert.equal(compareKey([guest,member],'safe').unsafe,false)
})
test('evicting old fixture runs does not alias a new run',()=>{
 const catalog=cacheCatalog(),entry=i=>({lab:i.toString(16).padStart(32,'0'),market:'north'})
 for(let i=0;i<65;i++)catalog('start',entry(i))
 assert.equal(catalog('observe',entry(0)),null)
 assert.equal(catalog('observe',entry(64)).reads,0)
})
