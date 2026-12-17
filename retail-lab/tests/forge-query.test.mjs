import assert from 'node:assert/strict'
import test from 'node:test'
import { sourceGraphs } from '../lib/migration/import-source.mjs'
import { variants,baseline,target } from '../lib/migration/imports.mjs'
import { queryFiles,validDraft } from '../lib/forge/query-exercise.mjs'
import { analyzeQuery } from '../lib/forge/query-analysis.mjs'
import { limit } from '../lib/forge/exercise.mjs'

test('both editor files match every compiled client boundary and dependency combination',async()=>{
 const {graphs}=await sourceGraphs()
 for(const id of variants){
  const {plan,error}=analyzeQuery(queryFiles(id))
  assert.equal(error,undefined)
  assert.equal(plan.id,id)
  const graph=graphs[id]
  assert.equal(plan.usesEntry,!!graph.entry)
  assert.equal(plan.query,!!graph.prefetch)
  assert.equal(plan.query,!!graph.observer)
  assert.equal(plan.context,!!graph.context)
  assert.equal(plan.registry,graph.registry.realm==='client')
  assert.equal(plan.checks.every(Boolean),id===target)
  assert(plan.locations.every(loc=>loc.line>=1))
 }
})

test('formatting, local names and prop order do not determine the result',()=>{
 const files=queryFiles('registry')
 files.page=files.page.replace('const model','const item').replace('{model}','{item}')
 files.entry=files.entry.replace('sku={model.sku} sizes={model.sizes}','sizes={model.sizes}\n    sku={model.sku}')
 assert.equal(analyzeQuery(files).plan.id,'registry')
 files.entry=files.entry.replace('sizes={model.sizes}','sizes={model.sku}')
 assert.match(analyzeQuery(files).error,/sizes/)
})

test('partial edits explain a mismatched entry without counting query retirement',()=>{
 const files=queryFiles(baseline)
 files.page=queryFiles('registry-context').page
 const result=analyzeQuery(files)
 assert.equal(result.file,'entry')
 assert.match(result.error,/model/)
 assert.equal(result.plan,undefined)
 files.entry=queryFiles('registry-context').entry
 assert.deepEqual(analyzeQuery(files).plan.checks,[true,false,false])
})

test('only the reachable entry participates in the match',()=>{
 const files=queryFiles(target)
 files.entry='this is outside the graph'
 assert.equal(analyzeQuery(files).plan.id,target)
 files.page=queryFiles('registry').page
 assert.equal(analyzeQuery(files).file,'entry')
})

test('invalid and unsupported drafts stay inert',()=>{
 assert.equal(validDraft({page:42,entry:''}),false)
 const initial=queryFiles(baseline)
 for(const files of [
  {page:'x'.repeat(limit+1)}, {entry:'globalThis.forgeExecuted = true'},
  {page:'import "./extra"\n'+initial.page},
  {entry:initial.entry.replace("'use client'",'')},
  {entry:initial.entry.replace('<ContextBuy />','<ContextBuy model={model} />')},
  {entry:initial.entry.replace('state={state}','state={other}')},
  {page:initial.page.replace('await prefetch()', 'prefetch()')},
  {page:initial.page.replace('prefetch()', 'prefetch("x")')},
  {page:queryFiles(target).page.replace("load('atlas')","load('alpine')")},
  {page:queryFiles(target).page.replace("from './load'","from './extra'")}
 ]){
  const result=analyzeQuery({...initial,...files})
  assert.ok(result.error&&result.line)
  assert.equal(result.plan,undefined)
 }
 assert.equal(globalThis.forgeExecuted,undefined)
})
