import assert from 'node:assert/strict'
import { queryFiles } from '../lib/forge/query-exercise.mjs'
import { baseline,target } from '../lib/migration/imports.mjs'

export async function verifyForgeQuery(browser,base){
 const page=await browser.newPage({viewport:{width:1280,height:960}})
 page.setDefaultTimeout(15000)
 const errors=[],reads=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('request',request=>{
  if(new URL(request.url()).pathname==='/boundary/snapshot')reads.push(request.frame().url())
 })
 const button=name=>page.getByRole('button',{name})
 const edit=async(file,source)=>{
  await page.getByLabel(file+'.tsx code editor').click()
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.insertText(source)
 }
 async function match(id){
  await page.locator('.fq-match a[href="/boundary/'+id+'"]').waitFor()
  await page.getByText(/Size selection verified/).waitFor()
  const values=await page.locator('.fq-numbers strong').allTextContents()
  assert.equal(values[2],id.includes('-query')?'1':'0')
  return values
 }
 try{
  await page.goto(base+'/migration/forge/query')
  const original=await match(baseline)
  assert.equal(reads.length,1)
  await button(/React Query · Both/).click()
  await button(/Query prefetch · Server/).waitFor()
  const step=queryFiles('registry-context')
  await edit('page',step.page)
  await page.locator('.fg-problem').waitFor()
  assert.match(await page.locator('.fg-problem').innerText(),/entry.tsx/)
  assert.equal(await page.locator('.fq-match a').getAttribute('href'),'/boundary/'+baseline)
  await edit('entry',step.entry)
  await match('registry-context')
  assert.equal(await button(/React Query · Both/).count(),0)
  await button(/Direct props/).click()
  await match('registry')
  assert.equal(await button(/ProductContext · Client/).count(),0)
  await button(/Picker only/).click()
  const final=await match(target)
  assert(parseFloat(final[0])<parseFloat(original[0]))
  await button(/BuyPanel · Client boundary/).waitFor()
  await button('Restore previous pair').click()
  await match('registry')
  assert.equal(reads.length,1)
  await page.reload()
  await match('registry')
  await page.setViewportSize({width:375,height:820})
  await button(/Reset/).click()
  await match(baseline)
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await edit('entry','globalThis.forgeExecuted = true')
  await page.locator('.fg-problem').waitFor()
  assert.equal(await page.evaluate(()=>globalThis.forgeExecuted),undefined)
  await button(/Get a hint/).click()
  await button('Load this step').click()
  await match('registry-context')
  await page.getByRole('link',{name:/Inspect all eight/}).click()
  await button(/Block registry · Client/).waitFor()
  assert.equal(await page.getByRole('switch',{name:'React Query'}).getAttribute('aria-checked'),'false')
  assert.equal(await page.getByRole('switch',{name:'ProductContext'}).getAttribute('aria-checked'),'true')
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
