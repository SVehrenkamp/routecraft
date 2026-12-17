import assert from 'node:assert/strict'
import test from 'node:test'
import { baseline,target,options,variant,variants,compareChunks } from '../lib/migration/imports.mjs'
import { sourceGraphs,traceGraph } from '../lib/migration/import-source.mjs'
import { scriptMetrics } from '../lib/migration/import-metrics.mjs'

test('eight source graphs track real imports and guard server-only loaders',async()=>{
 const {graphs}=await sourceGraphs()
 assert.equal(Object.keys(graphs).length,8)
 for(const id of variants){
  const nodes=graphs[id],flags=options(id)
  assert.equal(variant(flags),id)
  assert.equal(nodes.registry.realm,flags.registry?'client':'server',id)
  assert.equal(nodes.readout.realm,nodes.registry.realm)
  assert.equal(nodes.load.realm,'server')
  assert.equal(nodes.contract.realm,'server')
  assert.equal(nodes.picker.realm,'client')
  assert.equal(Boolean(nodes.context),flags.context)
  assert.equal(Boolean(nodes.observer),flags.query)
  assert.equal(Boolean(nodes.prefetch),flags.query)
  assert.equal(nodes.tanstack?.realm,flags.query?'both':undefined)
  assert.equal(Object.values(nodes).filter(node=>node.entry).length,1)
 }
 assert.deepEqual(Object.keys(graphs[target]).filter(key=>graphs[target][key].realm!=='server'),['picker'])
})
test('the teaching graph refuses a recursive entry, hidden imports or server leakage',async()=>{
 const {graphs,sources}=await sourceGraphs()
 const entry=graphs[baseline].entry.path
 const change=source=>traceGraph(baseline,{...sources,[entry]:source})
 assert.throws(()=>change("import Broken from './registry-query-context'"),/Cyclic/)
 assert.throws(()=>change("import Broken from './unknown'"),/Unmapped/)
 assert.throws(()=>change("'use client'\nimport { load } from '../../../lib/load'"),/Client path reached/)
})
test('cached scripts count toward body size while unrelated requests do not',()=>{
 const origin='https://lab.example'
 const entry=(path,transferSize)=>({name:origin+path,decodedBodySize:90,encodedBodySize:60,transferSize})
 const base=entry('/_next/static/base.js?a=1',0),chunk=entry('/_next/static/product.js',360)
 const report=scriptMetrics([base,chunk,entry('/_next/static/theme.css',600),entry('/boundary/snapshot',500),entry('/other.js',100)],origin)
 assert.equal(report.decoded,180)
 assert.equal(report.encoded,120)
 assert.equal(report.transfer,360)
 assert.equal(report.requests,1)
 assert.deepEqual(compareChunks(report.scripts,[report.scripts[0]]).map(file=>file.group),['Shared','Baseline only'])
 assert.throws(()=>scriptMetrics([{...base,decodedBodySize:0}],origin),/incomplete/)
})
