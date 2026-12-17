import assert from 'node:assert/strict'
import { COOKIE,PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

export async function verifyComposition(browser,base){
 const context=await browser.newContext({viewport:{width:1280,height:960}})
 const page=await context.newPage(),errors=[],documents=[]
 page.setDefaultTimeout(10000)
 page.on('pageerror',error=>errors.push(error.message))
 page.on('response',response=>{
  if(response.request().resourceType()==='document'&&response.url().includes('/composition/'))documents.push(response)
 })
 const frame=page.frameLocator('iframe')
 const button=name=>page.getByRole('button',{name,exact:true})
 const ready=async()=>{
  await page.locator('.cfg-summary[data-ready=yes]').waitFor()
  const counts=await page.locator('.cfg-summary b').allTextContents()
  assert.deepEqual(counts.slice(0,2),['1','1'])
  const source=await documents.at(-1).text()
  for(const token of [PRIVATE_SENTINEL,'extra public data','lab-test-visitor'])assert(!source.includes(token))
  return counts.slice(2).map(v=>parseInt(v,10))
 }
 async function choose(name,value){
  await page.getByRole('combobox',{name,exact:true}).selectOption(value)
  return ready()
 }
 async function trySize(){
  await frame.getByRole('combobox').selectOption('M')
  await frame.getByText('Selection · atlas / M').waitFor()
 }
 try{
  await page.goto(base+'/migration/config')
  const [hero,delivery]=await ready()
  assert(hero<delivery)
  await trySize()
  await button('Pin this run').click()
  await button('Before last reveal').click()
  await frame.locator('[data-part="shipping"] b').waitFor({state:'hidden'})
  assert(await frame.getByText('Atlas Jacket').isVisible())
  await page.getByRole('slider').press('Home')
  await frame.locator('[data-part="primary"]').waitFor({state:'hidden'})
  await button('Return to live').click()
  await frame.getByText('Selection · atlas / M').waitFor()
  assert.equal(documents.length,1)
  const [clientHero,clientDelivery]=await choose('Block registry','client')
  assert(clientHero<clientDelivery)
  await frame.locator('[data-owner="client"]').waitFor()
  await trySize()
  await button('Move Delivery up').click()
  await ready()
  assert.deepEqual(await frame.locator('[data-part]').evaluateAll(nodes=>nodes.map(n=>n.dataset.part)),
   ['primary','details','shipping','purchase','perk'])
  const [held,complete]=await choose('Wait for location','page')
  assert(held>=900&&complete>=900)
  await choose('Page API','coupled')
  const starts=await page.locator('.cfg-lane code').allTextContents()
  assert(parseInt(starts[1])>=parseInt(starts[0].split('–')[1]))
  await choose('Resolver','unavailable')
  await frame.getByText('Product withheld').waitFor()
  assert.equal(await frame.locator('select').count(),0)
  await choose('Page API','independent')
  await frame.getByText('Delivery unavailable').waitFor()
  await trySize()
  await choose('Resolver','fast')
  await choose('Store hints','empty')
  assert.equal(await frame.getByText('Choose a store').count(),2)
  await context.addCookies([{name:COOKIE.sdd,value:'store-east',url:base},{name:COOKIE.visitor,value:'lab-test-visitor',url:base}])
  await choose('Store hints','cookies')
  await frame.getByText(/store-east/).waitFor()
  await page.setViewportSize({width:390,height:844})
  await choose('CMS release','optional')
  await page.getByText(/Skipped optional campaign/).waitFor()
  assert.equal(await frame.locator('[data-part]').count(),5)
  await trySize()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert(await frame.locator('body').evaluate(node=>node.scrollWidth<=node.ownerDocument.defaultView.innerWidth))
  for(const release of ['missing','duplicate','schema']){
   await choose('CMS release',release)
   await frame.getByText('Product withheld').waitFor()
   assert.equal(await frame.locator('select').count(),0)
  }
  assert.deepEqual(errors,[])
  console.log('  Server registry hero / delivery DOM:',hero,delivery,'ms. Client registry:',clientHero,clientDelivery,'ms. Parent wait:',held,'ms.')
 }finally{await context.close()}
}
