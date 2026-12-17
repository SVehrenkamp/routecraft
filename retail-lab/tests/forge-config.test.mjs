import test from 'node:test'
import assert from 'node:assert/strict'
import { analyzeConfig } from '../lib/forge/config-analysis.mjs'
import { starter,serverMap,narrow,solution } from '../lib/forge/config-exercise.mjs'
import { limit } from '../lib/forge/exercise.mjs'

test('each registry and wait combination maps to its own compiled behavior',()=>{
 for(const [source,registry,wide] of [[starter,'client',true],[serverMap,'server',true],[narrow,'server',false]]){
  for(const wait of ['page','slots']){
   const draft=wait==='page'?source:source.replace('await store','store')
   const result=analyzeConfig(draft)
   assert.deepEqual(result.plan,{registry,wide,wait,lines:[11,registry==='client'?11:14,9]})
  }
 }
})

test('formatting, import order, a return statement and reordered props preserve the plan',()=>{
 const code=solution.replace('Block, BuyPanel','BuyPanel, Block').replace('block => (','block => { return (')
  .replace('  ))','  ) })').replace('sku={model.sku} sizes={model.sizes}','sizes={model.sizes} sku={model.sku}')
 assert.deepEqual(analyzeConfig('// Storefront\n'+code).plan,{...analyzeConfig(solution).plan,lines:[12,15,10]})
})

test('keep one validated read, the original block order, stable identity and shared slots',()=>{
 for(const [from,to,pattern] of [
  ["loadPage('atlas')","loadPage('other')",/atlas/],
  ['return model',"await loadPage('atlas')\n  return model",/one page read/],
  ['model.blocks.map','[hero, buy].map',/CMS order/],
  ['model.blocks.map','model.blocks.reverse().map',/CMS order/],
  ['block.id','block.kind',/identity/],
  ['block.id','index',/identity/],
  ['slots={slots}','slots={null}',/unchanged/],
  ['model, store','model, resolveStore()',/original lookup/],
  ['resolveStore()','await resolveStore()',/promise/]
 ]){
  const result=analyzeConfig(solution.replace(from,to))
  assert.match(result.error,pattern)
  assert(result.line>0&&!result.plan)
 }
})

test('only the modeled client boundaries and fixture imports are accepted',()=>{
 for(const source of [
  "'use client'\n"+solution,solution.replace('Block, BuyPanel','Block'),
  solution.replace('sku={model.sku}','{...model}'),solution.replace('model.sizes','model.blocks'),
  solution.replace('sizes={model.sizes}','sizes={model.sizes} onClick={fn}'),
  solution.replace('BuyPanel sku','button sku'),solution.replace('picker={','other={'),
  solution.replace('./store','./helpers'),solution.replace('block =>','async block =>'),
  solution.replace('model.sku','run()'),solution+'\nrun()',solution.slice(0,-1),' '.repeat(limit+1),null
 ])assert(analyzeConfig(source).error)
})
