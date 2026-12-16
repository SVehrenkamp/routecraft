import assert from 'node:assert/strict'
import { COOKIE,PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

export async function verifyTimeline(browser,base){
 const context=await browser.newContext({viewport:{width:1280,height:900}})
 try{
  const page=await context.newPage(),errors=[],requests=[]
  page.setDefaultTimeout(10000)
  page.on('pageerror',error=>errors.push(error.message))
  page.on('request',request=>{
   const url=new URL(request.url())
   if(url.searchParams.has('run') && url.pathname.endsWith('/atlas'))requests.push(url)
  })
  await page.goto(base+'/migration')
  const choose=(name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value)
  const row=name=>page.getByRole('button',{name:new RegExp('^'+name+' ')})
  const heading=name=>page.getByRole('heading',{name}).waitFor()
  await choose('Implementation','reference')
  await choose('Demo persona','member-a')
  await choose('Session SDD store','store-east')
  const pagesResponse=page.waitForResponse(response=>response.url().includes('/legacy/atlas?'))
  await page.getByRole('button',{name:/Compare these conditions/}).click()
  await heading('Product streamed before location resolved')
  assert.equal(requests.length,2)
  assert.equal(new Set(requests.map(url=>url.searchParams.get('run'))).size,2)
  const body=await (await pagesResponse).text()
  for(const value of [PRIVATE_SENTINEL,'lab-account-a',COOKIE.visitor])assert(!body.includes(value))
  const time=async name=>parseInt(await row(name).locator('strong').innerText(),10)
  assert(await time('App Router Product HTML')<await time('App Router Location'))
  assert(await time('Pages Router Product HTML')>=await time('Pages Router Location'))
  await heading(/Location held ready page data/)
  await row('App Router Product HTML').click()
  await heading('Only delivery waits for location')
  for(const router of ['App Router','Pages Router']){
   await row(router+' Location').click()
   await page.getByText(/Delivery used store-east/).waitFor()
   await page.getByText(/member · visitor from account/).waitFor()
  }
  const slider=page.getByRole('slider',{name:'Timeline position'})
  await slider.press('Home')
  assert.equal(await slider.inputValue(),'0')
  await page.getByRole('button',{name:/Play/}).click()
  await page.getByRole('button',{name:/Pause/}).click()
  await slider.press('End')
  assert.equal(await slider.inputValue(),await slider.getAttribute('max'))
  assert.equal(requests.length,2,'Replay must reuse the captured responses.')
  await page.setViewportSize({width:390,height:844})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
  const tracks=await page.locator('.tl-track').evaluateAll(nodes=>nodes.map(node=>{
   const {x,width}=node.getBoundingClientRect()
   return [x,width]
  }))
  assert.equal(tracks.length,8)
  assert(tracks.every(([x,w])=>x===tracks[0][0] && w===tracks[0][1]),'All rows must use the same time scale.')
  await choose('Page API','coupled')
  await heading('Location gates both pages')
  for(const router of ['Pages Router','App Router']){
   assert(await time(router+' Page API')>await time(router+' Location'))
   assert(await time(router+' Product HTML')>=await time(router+' Page API'))
  }
  await choose('Location service','unavailable')
  await heading('Both requests blocked')
  assert.equal(await page.getByRole('button',{name:/Product HTML Blocked/}).count(),2)
  await choose('Page API','independent')
  await row('App Router Delivery HTML').click()
  await heading('Delivery unavailable')
  await choose('Location service','timeout')
  await heading('Product streamed before location resolved')
  await row('Pages Router Location').click()
  await page.getByText(/request budget expired/).waitFor()
  await choose('Location service','fast')
  await heading('Location added no wait after page data')
  assert.deepEqual(errors,[])
 }finally{await context.close()}
}
