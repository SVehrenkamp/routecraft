import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from '../lib/fixture.mjs'
import { normalize, pageRequest } from '../lib/page-contract.mjs'
const valid=()=>fixture('atlas').data

test('preserves editorial order and stable keys',()=>{
  const page=valid()
  page.blocks.reverse()
  assert.deepEqual(normalize(page,'atlas').blocks.map(b=>b.id),['purchase','details','primary'])
})
test('projects a narrow public model',()=>{
  const p=normalize(valid(),'atlas')
  assert.equal(p.price,89)
  assert.equal(p.currency,'USD')
  assert.equal('merchandising' in p,false)
  assert.equal(p.canonical,'/p/atlas')
})
test('reports a known optional module without rendering it',()=>{
  const p=normalize(fixture('optional').data,'optional')
  assert.deepEqual(p.warnings,['unsupported-optional-campaign'])
  assert.equal(p.blocks.length,3)
})
test('refuses a purchase path without buy',()=>{
  assert.throws(()=>normalize(fixture('invalid').data,'invalid'))
})
for (const [description,mutate] of [
 ['unknown version',p=>p.version=2],
 ['wrong product',p=>p.product.sku='other'],
 ['unsafe canonical',p=>p.seo.canonical='https://invalid.example'],
 ['duplicate IDs',p=>p.blocks[1].id='primary'],
 ['duplicate buy',p=>p.blocks.push({id:'second',kind:'buy'})],
 ['negative price',p=>p.product.price=-1],
 ['unsupported block',p=>p.blocks.push({id:'oops',kind:'execute'})],
 ['invalid size',p=>p.product.sizes=['unavailable']]
])test('rejects '+description,()=>{
  const page=valid()
  mutate(page)
  assert.throws(()=>normalize(page,'atlas'))
})
test('propagates temporary failure and treats only 404 as absence',async t=>{
  t.mock.method(globalThis,'fetch',async address=>{
    const f=fixture(new URL(address).searchParams.get('sku'))
    return Response.json(f.data,{status:f.status})
  })
  assert.equal(await pageRequest('absent','test'),null)
  await assert.rejects(()=>pageRequest('outage','test'),/unavailable/)
  assert.equal((await pageRequest('alpine','test')).product.name,'Alpine Parka')
})
