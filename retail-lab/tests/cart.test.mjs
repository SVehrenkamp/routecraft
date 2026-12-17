import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { cartService } from '../lib/migration/cart-fixture.mjs'
import { createFixtureServer } from '../lib/fixture-server.mjs'

const key=()=>randomUUID().replaceAll('-','')
const intent=(revision=1,quantity=1)=>({action:'add',revision,quantity,id:key()})
function open(){
 const cart=cartService(),run=key(),session=key()
 const send=command=>cart({run,session,command})
 const initial=send({action:'start'})
 return {send,initial,other:command=>cart({run,session:key(),command})}
}

test('the service checks all three changes and replays the rejection after recovery',()=>{
 const {send,initial}=open()
 send({action:'price',revision:1,value:9900})
 send({action:'store',revision:2,value:'store-west'})
 send({action:'stock',revision:3,value:0})
 const attempt=intent(),result=send(attempt)
 assert.deepEqual(result.receipt.issues,['store','price','stock'])
 assert.deepEqual(result.receipt.shown,initial.current)
 assert.equal(result.lines.length,0)
 send({action:'stock',revision:4,value:1})
 assert.deepEqual(send(attempt).receipt,result.receipt)
 const success=send(intent(5))
 assert.deepEqual(success.receipt.issues,[])
 assert.equal(success.lines[0].store,'store-west')
 assert.equal(success.lines[0].cents,9900)
 assert.equal(send({action:'store',revision:5,value:'store-north'}).current.stock,3)
})

test('available stock includes existing units at that store and may change safely',()=>{
 const {send}=open()
 send({action:'stock',revision:1,value:2})
 assert.equal(send(intent(1)).lines.length,1)
 assert.deepEqual(send(intent(1,2)).receipt.issues,['stock'])
 assert.equal(send(intent(2)).lines.length,2)
 send({action:'store',revision:2,value:'store-west'})
 assert.deepEqual(send(intent(2)).receipt.issues,['store'])
 assert.equal(send(intent(3,2)).lines.length,3)
})

test('reject foreign sessions, stale control edits, invalid requests and conflicting retries',()=>{
 const {send,other}=open()
 for(const command of [{action:'read'},intent(),{action:'start'}])assert(other(command).error)
 for(const command of [intent(0),intent(2),intent(1,0),intent(1,4),intent(1,'1'),intent(1,1.2),
  {...intent(),id:'x'},{action:'price',revision:1,value:1},{action:'store',revision:1,value:'shop'},
  {action:'stock',revision:2,value:3}])assert(send(command).error)
 const add={...intent(),price:1,cents:1,store:'store-west',stock:999}
 const accepted=send(add)
 assert.equal(accepted.lines[0].cents,8900)
 assert.equal(accepted.lines[0].store,'store-north')
 assert(send({...add,quantity:2}).error)
 send({action:'price',revision:1,value:9900})
 assert(send({...add,revision:2}).error)
 assert.equal(send(add).lines.length,1)
 assert.deepEqual(send(intent()).receipt.issues,['price'])
})

test('concurrent HTTP submissions use one intent and enforce remaining stock',async t=>{
 const server=createFixtureServer()
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 t.after(()=>server.close())
 const run=key(),session=key()
 async function post(command){
  const res=await fetch('http://127.0.0.1:'+server.address().port+'/migration/cart',{
   method:'POST',body:JSON.stringify({run,session,command})})
  assert.equal(res.status,200)
  return res.json()
 }
 await post({action:'start'})
 const add=intent(1,2)
 const pair=await Promise.all([post(add),post(add)])
 assert.equal(pair.filter(r=>r.replay).length,1)
 assert.deepEqual(pair[0].receipt,pair[1].receipt)
 const competing=await Promise.all([post(intent()),post(intent())])
 assert.equal(competing.filter(r=>r.receipt.issues.includes('stock')).length,1)
 assert.equal((await post({action:'read'})).lines.length,2)
})
