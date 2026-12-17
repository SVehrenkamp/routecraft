import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {check} from './assess.mjs'
import Sequence from './course-contract.cjs'
import {COOKIE, PRIVATE_SENTINEL} from '../lib/migration/policy.mjs'

export async function verifySummit({base, origin, browser, events, readProductStream}, track) {
  const run=randomUUID()
  const path=(sku='atlas', scenario='fast', release='current', token=randomUUID())=>
    base+'/summit/'+track+'/'+sku+'?'+new URLSearchParams({run:token, scenario, release})
  const headers=store=>({cookie:COOKIE.sdd+'='+store+'; '+COOKIE.visitor+'=lab-shared; '+COOKIE.preferred+'=store-north'})
  const west=headers('store-west')
  const baseline=await readProductStream(base+'/legacy/atlas?timeline=1&scenario=slow&run='+randomUUID(),west)
  const sample=await readProductStream(path('atlas','slow','current',run),west)
  const trace=await events(run)
  const count=kind=>trace.filter(e=>e.kind===kind).length
  const metrics={pagesMs:baseline.productAt, productMs:sample.productAt, deliveryMs:sample.deliveryAt,
    reads:count('page:start'),locations:count('location:start')}
  console.log('  Atlas observation',metrics)

  async function visit(fn, javaScriptEnabled=true) {
    const context=await browser.newContext({javaScriptEnabled})
    try {
      const page=await context.newPage()
      page.setDefaultTimeout(4500)
      await fn(page)
    } finally {await context.close()}
  }

  const exercises={
    'critical-path':async()=>{
      assert.equal(baseline.status,200)
      assert.notEqual(baseline.productAt,null,'Pages baseline unavailable')
      assert.equal(sample.status,200)
      assert(sample.pendingBeforeDelivery && sample.productAt!==null && sample.productAt<sample.deliveryAt,
        'Expected a pending section and actual Atlas HTML before the delivery response.')
      assert.equal(sample.deliveryStatus,'resolved')
    },
    'read-budget':async()=>{
      assert.equal(metrics.reads,1,'Count the matching metadata and product reads.')
      assert.equal(metrics.locations,1,'Share one lookup across the store slots.')
    },
    privacy:async()=>{
      const url=path()
      for (const store of ['store-east','store-west']) {
        const {html}=await readProductStream(url,headers(store))
        for(const secret of [PRIVATE_SENTINEL,'extra public data','lab-shared'])
          assert(!html.includes(secret),'A raw envelope or visitor value crossed the client boundary.')
        assert(html.includes('<h2>'+store+'</h2>'),'Expected session delivery at '+store)
        assert(!html.includes(store==='store-east'?'store-west':'store-east'),'Retained a different session store.')
      }
    },
    configuration:()=>visit(async page=>{
      await page.goto(path('atlas','fast','optional'))
      const blocks=page.locator('article [data-block]')
      assert.deepEqual(await blocks.evaluateAll(nodes=>nodes.map(n=>n.dataset.block)),
        ['shipping','details','primary','perk','purchase'],'Keep the five supported blocks in the new CMS order.')
      for(const [id,tag] of [['shipping','[data-fulfillment-status]'],['primary','h1'],['purchase','select']])
        assert.equal(await page.locator('[data-block="'+id+'"] '+tag).count(),1,'Missing rendering in '+id)
      assert.match(await page.locator('[data-block="details"]').innerText(),/packable hood/)
      // The document load event can precede the streamed Suspense reveal.
      await page.locator('[data-block="perk"]').filter({hasText:/Local offers pending/}).waitFor({state:'visible'})
      for (const release of ['missing','schema','duplicate']) {
        const res=await page.goto(path('atlas','fast',release))
        assert.notEqual(res.status(),404)
        assert.equal(await page.locator('[data-catalog-error]').count(),1,'Show the controlled failure for '+release)
        assert.equal(await page.locator('article select,article form').count(),0,'Invalid contract exposed purchase UI.')
      }
    }),
    discovery:()=>visit(async page=>{
      const res=await page.goto(path())
      assert.equal(res.status(),200)
      assert.equal(await page.locator('h1').innerText(),'Atlas Jacket')
      assert.match(await page.locator('article').innerText(),/USD 89/)
      assert.equal(await page.title(),'Atlas Jacket | Northstar')
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),'http://127.0.0.1:3000/p/atlas')
      const missing=await page.goto(path('retired'))
      assert.equal(missing.status(),404,'A retired SKU needs a 404 before flush.')
    },false),
    resilience:async()=>{
      for (const scenario of ['timeout','unavailable']) {
        const result=await readProductStream(path('atlas',scenario),west)
        assert.equal(result.status,200)
        assert.notEqual(result.productAt,null)
        assert.equal(result.deliveryStatus,'unavailable','Missing unavailable fallback for '+scenario)
      }
    },
    navigation:()=>visit(async page=>{
      const requests=[]
      page.on('request',r=>{if(r.resourceType()==='document'||/fixture\/page|migration\/snapshot/.test(r.url()))requests.push(r.url())})
      await page.goto(path(),{waitUntil:'networkidle'})
      const size=page.getByLabel('Size',{exact:true})
      await size.selectOption('M')
      await page.getByText('Selection · atlas / M').waitFor()
      await page.evaluate(()=>window.dispatchEvent(new Event('visibilitychange')))
      await page.getByRole('link',{name:'Switch product'}).click()
      await page.getByRole('heading',{name:'Alpine Parka'}).waitFor()
      assert.equal(await size.inputValue(),'','A size carried into the next SKU.')
      assert.equal(requests.length,1,'Unexpected extra document or browser page API request.')
    }),
    purchase:()=>visit(async page=>{
      for (const [drift,decision] of Object.entries({stable:'added',price:'price',stock:'stock',store:'store',all:'store+price+stock'})) {
        const res=await page.request.post(base+'/summit/start',{form:{track,drift,scenario:'fast',release:'current'},maxRedirects:0})
        const url=new URL(res.headers().location,base)
        url.pathname='/summit/'+track+'/atlas'
        await page.goto(url.href)
        const lab=url.searchParams.get('lab')
        const session=(await page.context().cookies(url.href)).find(c=>c.name==='rc_cart').value
        for(const replay of [false,true]){
          await page.getByRole('button',{name:replay?'Replay add':'Add quoted item'}).click()
          const output=page.locator('output[data-replay="'+replay+'"]')
          await output.waitFor()
          assert.equal(await output.getAttribute('data-decision'),decision,'Unexpected decision for '+drift)
          const response=await fetch(origin+'/migration/cart',{method:'POST',body:JSON.stringify({run:lab,session,command:{action:'read'}})})
          assert.equal((await response.json()).lines.length,drift==='stable'?1:0,'Cart diverged for '+drift)
        }
      }
    })
  }
  const checks=[]
  for(const [id] of Sequence.summit.gates){
    const result=await check(id,exercises[id])
    console.log('  '+(result.passed?'PASS ':'FAIL ')+id, result.detail||'')
    checks.push({id,passed:result.passed})
  }
  return {metrics,checks}
}
