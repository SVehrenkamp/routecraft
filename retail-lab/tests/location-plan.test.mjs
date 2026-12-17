import test from 'node:test'
import assert from 'node:assert/strict'
import {defaults,model,strategies,identity,validOptions} from '../lib/migration/location-plan.mjs'

const run=changes=>model({...defaults,...changes})

test('controlled strategies isolate overlap, joining and browser startup',()=>{
  const results=Object.keys(strategies).map(strategy=>{
    const {product,wait,end}=run({strategy})
    return [product,wait,end]
  })
  assert.deepEqual(results,[[1140,1000,1140],[1000,860,1000],[140,0,1000],[140,0,1000],[140,0,1440]])
  assert.equal(run({strategy:'join',scenario:'fast'}).wait,0)
  assert.equal(run({strategy:'browser'}).nodes.location.start,440)
  assert.equal(run({strategy:'hint'}).nodes.hint.end,140)
  assert.equal(run({strategy:'hint',sdd:'invalid'}).nodes.hint,undefined)
})

test('every required store contract forces the page dependency and bypasses shared reuse',()=>{
  for(const strategy of Object.keys(strategies)){
    const options={contract:'coupled',strategy,catalog:'warm'}
    const p=run(options)
    assert.equal(p.policy,'serial')
    assert.equal(p.originReads,1)
    assert.equal(p.product,1140)
    assert.deepEqual(p.nodes.page.parents,['location'])
    for(const scenario of ['timeout','unavailable']){
      const unavailable=run({...options,scenario})
      assert.equal(unavailable.product,null)
      assert.equal(unavailable.originReads,0)
      assert.equal(unavailable.end,scenario==='timeout'?1500:80)
    }
  }
})

test('shared hits never short circuit private work or a failed resolver',()=>{
  const p=run({catalog:'warm',scenario:'timeout'})
  assert.equal(p.product,5)
  assert.equal(p.end,1500)
  assert.equal(p.originReads,0)
  assert.equal(p.result.status,'unavailable')
  const missing=run({preferred:'none',sdd:'invalid',contract:'coupled'})
  assert.equal(missing.result.status,'unresolved')
  assert.equal(missing.product,1140)
})

test('identity separates cookie lifetime, account attribution and store eligibility',()=>{
  assert.equal(identity({...defaults,visitor:'missing'}).source,'request')
  assert.equal(identity({...defaults,visitor:'rotate'}).persona,'anonymous')
  const profile=run({persona:'member-b',sdd:'none',preferred:'none',visitor:'missing'})
  assert.equal(profile.who.source,'account')
  assert.equal(profile.who.preference,'profile')
  assert.equal(profile.result.storeId,'store-south')
  assert.equal(run({persona:'member-b',sdd:'none'}).result.storeId,'store-north')
  assert.equal(run({persona:'member-b',visitor:'rotate'}).result.storeId,'store-west')
  assert.equal(JSON.stringify(profile).includes('lab-account-'),false)
})

test('all options are closed enums and every graph respects prerequisite completion',()=>{
  for(const change of [{strategy:'constructor'},{scenario:'unknown'},{sdd:'store-invalid'},{visitor:['missing']},{extra:'ignored'}])
    assert.equal(validOptions({...defaults,...change}),false)
  for(const strategy of Object.keys(strategies))for(const contract of ['coupled','independent'])
    for(const scenario of ['fast','medium','slow','timeout','unavailable'])for(const catalog of ['cold','warm']){
      const {nodes,end}=run({strategy,scenario,contract,catalog})
      for(const n of Object.values(nodes)){
        assert(n.end<=end)
        assert.equal(n.start,Math.max(0,...n.parents.map(id=>nodes[id].end)))
      }
    }
})
