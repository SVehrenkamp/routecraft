import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeCart } from '../lib/forge/cart-analysis.mjs'
import { evaluate,grade,partial,solution,starter } from '../lib/forge/cart-exercise.mjs'
import { limit } from '../lib/forge/exercise.mjs'
import { cartService } from '../lib/migration/cart-fixture.mjs'

const plan=source=>analyzeCart(source).plan
test('cart checks distinguish missing reviews from overselling the last unit',()=>{
 assert.deepEqual(grade(plan(starter)).checks,[false,false,false])
 const intermediate=grade(plan(partial))
 assert.deepEqual(intermediate.checks,[true,true,false])
 assert.match(intermediate.failure.label,/one in cart/)
 assert.deepEqual(grade(plan(solution)).checks,[true,true,true])
 assert.deepEqual(grade(plan(solution.replace('<=','<'))).checks,[true,true,false])
 assert.deepEqual(grade(plan(solution.replace('=== current.cents','>= current.cents'))).checks,[false,true,true])
})

test('formatting and equivalent comparisons work with real line numbers',()=>{
 const draft='// policy\n'+solution.replace("'use server'",'"use server";')
  .replace('inCart + intent.quantity <= current.stock','current.stock >= intent.quantity + inCart')
  .replace('shown.store === current.store','current.store === shown.store')
 assert.deepEqual(plan(draft).lines,[10,11,12])
 assert.equal(grade(plan(draft)).failure,undefined)
})

test('reject edits outside the three checks and unsupported expressions',()=>{
 for(const draft of [
  solution.replace('use server','use client'),solution.replace('parseIntent(input)','input'),
  solution.replace('commitCart(intent','commitCart(input'),solution.replace('price:','store:'),
  solution.replace('shown.cents','input.cents'),solution.replace('current.store','current.stock'),
  solution.replace('price:', '...extra, price:'),solution.replace('stock:', 'other:'),
  solution.replace('inCart +','intent.quantity +'),solution.replace('current.stock','getStock()'),
  solution.replace('current.stock','current["stock"]'),solution+'\nrun()',solution.slice(0,-3),
  ' '.repeat(limit+1),undefined
 ]){
  const result=analyzeCart(draft)
  assert(result.error&&result.line>0&&!result.plan)
 }
})

test('solution agrees with session cart receipts for combined drift, recovery, replay and shortage',()=>{
 const service=cartService()
 const send=command=>service({run:'1'.repeat(32),session:'2'.repeat(32),command})
 const initial=send({action:'start',forge:true})
 const add=(revision,id,quantity=1)=>({action:'add',revision,id:id.repeat(32),quantity})
 const check=(command,expected)=>{
  const {receipt,lines,replay}=send(command)
  assert.deepEqual([...receipt.issues].sort(),[...expected].sort())
  assert.deepEqual(evaluate(plan(solution),receipt).sort(),[...expected].sort())
  return {receipt,lines,replay}
 }
 const stale=check(add(1,'a'),['store','stock','price'])
 assert.deepEqual(stale.receipt.shown,initial.original)
 assert.deepEqual(stale.receipt.checked,initial.current)
 assert.deepEqual(evaluate(plan(starter),stale.receipt),[])
 assert.equal(stale.lines.length,0)
 send({action:'stock',revision:2,value:2})
 check(add(2,'b'),[])
 check(add(3,'c',2),['stock'])
 check(add(3,'d'),[])
 send({action:'stock',revision:3,value:0})
 const retry=check(add(2,'b'),[])
 assert.equal(retry.replay,true)
 assert.equal(retry.lines.length,2)
 assert.equal(retry.receipt.checked.stock,2)
 send({action:'store',revision:4,value:'store-north'})
 assert.equal(check(add(5,'e',3),[]).receipt.inCart,0)
})
