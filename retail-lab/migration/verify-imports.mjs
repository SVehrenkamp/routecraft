import assert from 'node:assert/strict'
import { baseline,target,variants,options } from '../lib/migration/imports.mjs'

export async function verifyImports(browser,base){
 const page=await browser.newPage({viewport:{width:1280,height:900}})
 const routes=[],errors=[],refreshes=[]
 page.setDefaultTimeout(20000)
 page.on('pageerror',error=>errors.push(error.message))
 page.on('request',req=>{
  const path=new URL(req.url()).pathname
  if(path==='/boundary/snapshot')refreshes.push(new URL(req.frame().url()).pathname)
  if(req.resourceType()==='document'&&path.startsWith('/boundary/'))routes.push(path)
 })
 const button=name=>page.getByRole('button',{name,exact:typeof name==='string'})
 const toggle=name=>page.getByRole('switch',{name,exact:true}).click()
 const metric=()=>page.locator('.ig-metrics strong').allTextContents()
 try{
  await page.goto(base+'/migration/imports')
  await button(/Measure again/).waitFor()
  assert.deepEqual(await page.locator('.ig [role=alert]').allTextContents(),[])
  assert.deepEqual(routes.sort(),variants.map(id=>'/boundary/'+id).sort())
  assert.deepEqual(refreshes.sort(),variants.filter(id=>options(id).query).map(id=>'/boundary/'+id).sort())
  const initial=await metric()
  assert.equal(initial[3],'1')
  await button('Block registry · Client').click()
  await page.getByText('View source',{exact:true}).click()
  assert.match(await page.locator('.ig-detail pre').innerText(),/model.blocks.map/)
  await button('Size picker').click()
  await button('Block registry · Server').waitFor()
  assert.equal((await metric())[3],'1')
  await toggle('React Query')
  assert.equal((await metric())[3],'0')
  assert.equal(await button('React Query · Both').count(),0)
  await button('ProductContext · Client boundary').click()
  await button('Pin selected as baseline').click()
  await toggle('ProductContext')
  await button('BuyPanel · Client boundary').waitFor()
  assert.equal(await page.locator('.ig-node.client').count(),1)
  assert.equal(await page.locator('.ig-node.boundary').count(),1)
  const final=await metric()
  assert(parseFloat(final[0])<parseFloat(initial[0]),'Expected the isolated picker to load less external JS.')
  await page.getByText(/Compare JS files/).click()
  assert(await page.locator('.ig-file').count()>0)
  await page.setViewportSize({width:390,height:844})
  await button(/Restore full stack/).click()
  await button('React Query · Both').click()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await button(/Remove React Query/).click()
  assert.equal((await metric())[3],'0')
  assert.equal(routes.length,8,'Changing controls should reuse the measured routes.')
  await button(/Measure again/).click()
  await button(/Measure again/).waitFor()
  assert.equal(routes.length,16)
  assert.deepEqual(await page.locator('.ig [role=alert]').allTextContents(),[])

  // Cross-check the two endpoints independently against decoded response bodies.
  for(const [id,expected] of [[baseline,initial],[target,final]]){
   const product=await browser.newPage()
   try{
    const scripts=[]
    product.on('response',res=>{
     if(new URL(res.url()).pathname.endsWith('.js'))scripts.push(res.body().then(body=>body.byteLength))
    })
    const response=await product.goto(base+'/boundary/'+id)
    assert.match(await response.text(),/<h1>Atlas Jacket<\/h1>/)
    if(options(id).query)await product.locator('[data-query="done"]').waitFor()
    await product.getByRole('combobox').selectOption('M')
    await product.getByText('Selection · atlas / M').waitFor()
    const total=(await Promise.all(scripts)).reduce((a,b)=>a+b,0)
    assert.equal(expected[0],(total/1024).toFixed(2)+' KiB')
   }finally{await product.close()}
  }
  console.log('  Registry + query + context:',initial.join(' / '),'→ picker:',final.join(' / '))
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
