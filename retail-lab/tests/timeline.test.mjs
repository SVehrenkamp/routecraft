import assert from 'node:assert/strict'
import test from 'node:test'
import { readMarkup,alignTrace,stateAt } from '../lib/migration/timeline.mjs'

test('chunk splits, RSC strings and buffering do not invent an early product reveal',async()=>{
 const encoder=new TextEncoder()
 const response=new Response(new ReadableStream({start(controller){
  for(const chunk of ['<script>self.__next_f.push("data-product-heading=\\"atlas\\"")</script><h',
   '1 data-product-heading="atlas">Atlas</h1><section data-fulfillment-status="pending">',
   '<section data-fulfillment-status="resolved">'])controller.enqueue(encoder.encode(chunk))
  controller.close()
 }}))
 let now=0
 const streamed=await readMarkup(response,()=>now+=100)
 assert.equal(streamed.productAt,200)
 assert.equal(streamed.pendingAt,200)
 assert.equal(streamed.deliveryAt,300)
 assert.equal(streamed.pendingBeforeDelivery,true)
 const buffered=await readMarkup(new Response(streamed.html),()=>300)
 assert.equal(buffered.pendingBeforeDelivery,false)
})

test('only the remainder of a slow parallel lookup blocks Pages after product data is ready',()=>{
 const trace={startedAt:10000,events:[
  {kind:'context-created',at:0},{kind:'location:start',at:4},{kind:'page:start',at:7},
  {kind:'page:ready',at:147},{kind:'location:ready',at:1004}
 ]}
 const markup={productAt:11024,deliveryAt:11024,pendingAt:null}
 const pages=alignTrace('pages','independent',trace,markup)
 assert.equal(pages.wait,857)
 assert.equal(pages.product,1024)
 assert.equal(stateAt(pages,500),'Props wait for location')
 const app=alignTrace('reference','independent',trace,{...markup,productAt:10160,pendingAt:10160})
 assert.equal(app.wait,null)
 assert.equal(stateAt(app,500),'Product HTML received')
 assert.throws(()=>alignTrace('reference','independent',trace,{...markup,productAt:null}),/missing/)
})
