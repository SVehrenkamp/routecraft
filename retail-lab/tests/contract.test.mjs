import test from 'node:test'
import assert from 'node:assert/strict'
import { fixture } from '../lib/fixture.mjs'
import { normalize, pageRequest, readPageDocument } from '../lib/page-contract.mjs'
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
 ['empty SEO title',p=>p.seo.title=''],
 ['blank SEO title',p=>p.seo.title='  '],
 ['blank product name',p=>p.product.name='\t'],
 ['empty copy',p=>p.blocks[1].body='  '],
 ['duplicate size choices',p=>p.product.sizes=['S','M','S']],
 ['blank block identifier',p=>p.blocks[0].id='  '],
 ['oversized block identifier',p=>p.blocks[0].id='x'.repeat(129)],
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
test('a block ID at the 128 character limit retains its original key',()=>{
  const page=valid(),id='k'.repeat(128)
  page.blocks[0].id=id
  assert.equal(normalize(page,'atlas').blocks[0].id,id)
})
test('accepts exactly 256 KiB even with a split UTF-8 character',async()=>{
  const value='é'+'a'.repeat(256*1024-4)
  const bytes=new TextEncoder().encode(JSON.stringify(value))
  const response=new Response(new ReadableStream({
    start(controller){
      controller.enqueue(bytes.slice(0,2))
      controller.enqueue(bytes.slice(2))
      controller.close()
    }
  }))
  assert.equal(await readPageDocument(response),value)
})
test('rejects oversized chunked page responses even without a content length',async t=>{
  let cancelled=false
  t.mock.method(globalThis,'fetch',async()=>new Response(new ReadableStream({
    start(controller){
      const encode=value=>controller.enqueue(new TextEncoder().encode(value))
      encode('{"field":"')
      for(let i=0;i<5;i++)encode('é'.repeat(32768))
      encode('"}')
    },
    cancel(){cancelled=true}
  })))
  await assert.rejects(()=>pageRequest('atlas','test'),/size limit/)
  assert.equal(cancelled,true)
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
