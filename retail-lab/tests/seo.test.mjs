import assert from 'node:assert/strict'
import test from 'node:test'
import {fixturePath,readDocument} from '../lib/migration/seo.mjs'

test('inspection is restricted to local fixture paths with separate trace IDs',()=>{
 assert.equal(fixturePath('pages','metadata'),'/legacy/atlas?seo=slow')
 assert.equal(fixturePath('app','missing'),'/p/missing')
 for(const value of ['constructor','__proto__','https://example.org','../']){
  assert.throws(()=>fixturePath('app',value))
  assert.throws(()=>fixturePath(value,'product'))
 }
 const [pages,app]=['pages','app'].map(router=>new URL(fixturePath(router,'delivery'),'http://localhost'))
 assert.equal(pages.searchParams.get('timeline'),'1')
 assert.equal(app.pathname,'/migration/reference/atlas')
 assert.notEqual(pages.searchParams.get('run'),app.searchParams.get('run'))
})

test('document reads retain arrival times, byte counts and split UTF-8',async()=>{
 let now=50
 const raw='<title>Veste été</title>',bytes=new TextEncoder().encode(raw)
 const response=new Response(new ReadableStream({start(controller){
  controller.enqueue(bytes.slice(0,14))
  controller.enqueue(bytes.slice(14))
  controller.close()
 }}))
 const reads=await readDocument(response,50,()=>now+=40)
 assert.deepEqual(reads.map(read=>read.at),[40,80])
 assert.equal(reads[0].bytes,14)
 assert.equal(reads[0].bytes+reads[1].bytes,bytes.length)
 assert.equal(reads.map(read=>read.text).join(''),raw)
})
test('capture rejects empty and oversized documents',async()=>{
 await assert.rejects(readDocument(new Response(''),0),/Empty document/)
 await assert.rejects(readDocument(new Response(new Uint8Array(2*1024*1024+1)),0),/limit/)
})
