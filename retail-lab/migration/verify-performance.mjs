import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { defaults } from '../lib/performance/settings.mjs'
import { PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

export async function verifyPerformance(browser,base){
 const page=await browser.newPage()
 page.setDefaultTimeout(45000)
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 const select=(name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value)
 async function capture(){
  await page.getByRole('button',{name:/Run comparison/}).click()
  await page.locator('.pf-results, .pf-warning').first().waitFor()
  assert.deepEqual(await page.locator('.pf-warning').allTextContents(),[])
 }
 try{
  const api=base+'/api/migration/performance'
  const data={...defaults,first:'pages'}
  assert.equal((await page.request.post(api,{data})).status(),403)
  assert.equal((await page.request.post(api,{data:{...data,network:'unbounded'},headers:{Origin:base}})).status(),400)
  await page.goto(base+'/migration/performance')
  await page.locator('.pf-plan').waitFor()
  await capture()
  await select('Network','local')
  await select('Location resolution','medium')
  await select('Page API','coupled')
  await select('Public catalog','warm')
  await select('Browser assets','warm')
  await select('Paired samples','3')
  await capture()
  await page.getByRole('heading',{name:'Median of 3 pairs'}).waitFor()
  await select('Inspect sample','2')
  await page.getByText('App Router · first',{exact:true}).waitFor()
  await page.setViewportSize({width:390,height:844})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:/Export JSON/}).click()])
  const raw=await readFile(await file.path(),'utf8')
  assert(!raw.includes(PRIVATE_SENTINEL))
  const {runs:[warm,cold]}=JSON.parse(raw)
  assert.deepEqual(cold.settings,defaults)
  assert.equal(cold.pairs.length,1)
  assert.deepEqual(warm.pairs.map(p=>p.first),['pages','app','pages'])
  for(const run of [warm,cold]){
   for(const pair of run.pairs){
    for(const sample of [pair.pages,pair.app]){
     assert.equal(sample.locationCalls,1)
     assert.equal(sample.store,'store-west')
     assert.equal(sample.reads,run===cold?1:0)
     assert.equal(sample.cache,run===cold?'miss':'hit')
     assert(sample.html>0&&sample.js>0&&sample.ttfb>0&&sample.fcp>0&&sample.lcp>0)
     assert(sample.picker>=sample.product&&sample.delivery>=sample.product)
     if(run===warm){
      assert(sample.cachedScripts>0)
      assert(sample.pageStart>=sample.locationEnd)
     }else{
      assert(sample.transfer>0)
      assert(sample.pageEnd<sample.locationEnd)
     }
    }
   }
  }
  await page.locator('.pf-entry').last().click()
  assert.equal(await page.getByRole('combobox',{name:'Network'}).inputValue(),defaults.network)
  await page.getByRole('heading',{name:'One measured pair'}).waitFor()
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
