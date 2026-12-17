import assert from 'node:assert/strict'
import { solution } from '../lib/forge/config-exercise.mjs'
import { PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

export async function verifyForgeConfig(browser,base){
 const page=await browser.newPage({viewport:{width:1280,height:990}})
 page.setDefaultTimeout(12000)
 const errors=[],documents=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('response',response=>{
  if(response.request().resourceType()==='document'&&response.url().includes('/composition/'))documents.push(response)
 })
 const frame=page.frameLocator('iframe')
 const button=name=>page.getByRole('button',{name})
 const see=text=>page.getByText(text,{exact:true}).first().waitFor()
 async function write(source){
  await page.getByLabel('page.tsx code editor').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(source)
 }
 async function ready(route){
  await page.locator('.fr-stats b').first().filter({hasText:/^1$/}).waitFor()
  const response=documents.at(-1)
  assert.equal(new URL(response.url()).pathname,'/composition/'+route)
  const source=await response.text()
  for(const token of [PRIVATE_SENTINEL,'extra public data','lab-test-visitor'])assert(!source.includes(token))
  const stats=await page.locator('.fr-stats b').allTextContents()
  assert.deepEqual(stats.slice(0,2),['1','1'])
  return stats.slice(2).map(v=>parseInt(v,10))
 }
 async function select(){
  await frame.getByRole('combobox').selectOption('M')
  await frame.getByText('Selection · atlas / M').waitFor()
 }
 try{
  await page.goto(base+'/migration/forge/config')
  await see('0 / 3 completed')
  await page.getByLabel('page.tsx code editor').waitFor()
  const [held]=await ready('client')
  assert(held>=900)
  await frame.locator('[data-owner="client"]').waitFor()
  await select()
  await button('Server map').click()
  await see('1 / 3 completed')
  await ready('wide')
  await frame.locator('[data-owner="server"]').waitFor()
  await select()
  await button('Narrow picker').click()
  await see('2 / 3 completed')
  await ready('server')
  await write(solution)
  await see('✦ Registry ready · 3 / 3')
  const [hero,delivery]=await ready('server')
  assert(hero<delivery)
  await select()
  const before=documents.length
  await write(solution.replace('block.id','index'))
  await see('Checks paused')
  await button(/Use key=/).waitFor()
  await write('globalThis.registryDraftExecuted = true')
  await button(/Use the named fixture/).waitFor()
  assert.equal(await page.evaluate(()=>globalThis.registryDraftExecuted),undefined)
  assert.equal(documents.length,before)
  await frame.getByText('Selection · atlas / M').waitFor()
  await write(solution)
  await see('✦ Registry ready · 3 / 3')
  const previous=documents.length
  await page.reload()
  await see('Draft restored')
  await see('✦ Registry ready · 3 / 3')
  await ready('server')
  assert.equal(documents.length,previous+1)
  await page.setViewportSize({width:375,height:810})
  await page.waitForFunction(()=>{
   const el=document.querySelector('iframe')
   const product=el.contentDocument.querySelector('.cp')
   return product&&Math.abs(product.offsetHeight-el.clientHeight)<=1
  })
  await page.locator('.fr-settings summary').click()
  await page.getByLabel('Resolver').selectOption('fast')
  await ready('server')
  await button('Move Delivery up').click()
  await ready('server')
  assert.deepEqual(await frame.locator('[data-part]').evaluateAll(nodes=>nodes.map(n=>n.dataset.part)),
   ['primary','details','shipping','purchase','perk'])
  await page.getByLabel('CMS release').selectOption('optional')
  await ready('server')
  await select()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await page.getByLabel('CMS release').selectOption('missing')
  await ready('server')
  await frame.getByText('Product withheld').waitFor()
  assert.equal(await frame.locator('select').count(),0)
  await page.getByLabel('CMS release').selectOption('current')
  await ready('server')
  await page.getByLabel('Resolver').selectOption('unavailable')
  await ready('server')
  await frame.getByText('Delivery unavailable').waitFor()
  await select()
  await button(/Reset/).click()
  await see('0 / 3 completed')
  await button(/Get a hint/).click()
  await button(/Next hint/).click()
  await button(/Next hint/).click()
  await button('Load solution').click()
  await see('✦ Registry ready · 3 / 3')
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
