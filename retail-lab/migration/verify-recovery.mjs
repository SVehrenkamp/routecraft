import assert from 'node:assert/strict'

export async function verifyRecovery(browser,base,events){
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.setDefaultTimeout(8000)
 const readStatuses=async run=>(await events(run)).filter(event=>event.kind==='catalog:read').map(event=>event.status)
 const failure=page.getByRole('heading',{name:'Product temporarily unavailable'})
 const size=page.getByRole('combobox',{name:'Size'})
 const locationRun=()=>new URL(page.url()).searchParams.get('recovery')
 try{
   await page.goto(base+'/recovery')
   await failure.waitFor()
   const run=locationRun()
   assert.match(run,/^recovery-[a-f0-9]{32}$/)
   await page.getByText('1 catalog read',{exact:true}).waitFor()
   assert.equal(await size.count(),0)
   assert.deepEqual(await readStatuses(run),[503])
   const checked=await page.locator('.recovery time').getAttribute('datetime')

   // Wait for the remounted error UI to read the trace before checking the counter.
   await Promise.all([
     page.waitForResponse(base+'/api/migration/trace/'+run),
     page.getByRole('button',{name:'Reset boundary'}).click()
   ])
   await failure.waitFor()
   await page.getByText('1 catalog read',{exact:true}).waitFor()
   assert.notEqual(await page.locator('.recovery time').getAttribute('datetime'),checked)
   assert.deepEqual(await readStatuses(run),[503])
   assert.equal(await size.count(),0)

   await page.getByRole('button',{name:'Retry server request'}).click()
   await page.getByRole('heading',{name:'Atlas Jacket'}).waitFor()
   await size.waitFor()
   await page.getByText('2 catalog reads',{exact:true}).waitFor()
   assert.deepEqual(await readStatuses(run),[503,200])
   assert.deepEqual(await page.locator('.recovery li').allTextContents(),['#1 · HTTP 503','#2 · HTTP 200'])
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)

   await page.getByRole('link',{name:'Start a fresh run'}).click()
   await failure.waitFor()
   await page.getByText('1 catalog read',{exact:true}).waitFor()
   assert.notEqual(locationRun(),run)
   assert.deepEqual(await readStatuses(locationRun()),[503])

   await page.goto(base+'/p/outage')
   await failure.waitFor()
   await Promise.all([
     page.waitForResponse(response=>response.url().startsWith(base+'/p/outage?')&&response.request().headers().rsc==='1'),
     page.getByRole('button',{name:'Retry server request'}).click()
   ])
   await failure.waitFor()
   assert.equal(await size.count(),0)
   assert.equal(await page.locator('.recovery').count(),0)

   const missing=await page.goto(base+'/p/missing')
   assert.equal(missing.status(),404)
   await page.getByRole('heading',{name:'Product not found'}).waitFor()
   assert.equal(await failure.count(),0)
 }finally{await page.close()}
}

export async function verifyProductDocument(browser,base){
 const page=await browser.newPage({javaScriptEnabled:false})
 page.setDefaultTimeout(8000)
 try{
   const product=await page.goto(base+'/p/atlas')
   assert.equal(product.status(),200)
   await page.getByRole('heading',{name:'Atlas Jacket'}).waitFor()
   assert.equal(await page.title(),'Atlas Jacket | Northstar')
   assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),'http://127.0.0.1:3000/p/atlas')
   assert.equal(await page.locator('.recovery').count(),0)
   const missing=await page.goto(base+'/p/missing')
   assert.equal(missing.status(),404)
   assert.match(await page.locator('meta[name="robots"]').first().getAttribute('content'),/\bnoindex\b/)
   const visible=await page.getByRole('heading',{name:'Product not found'}).isVisible()
   console.log('  Missing document without JavaScript: 404, noindex, visible heading = '+visible)
   assert.equal(await page.getByRole('combobox').count(),0)
 }finally{await page.close()}
}
