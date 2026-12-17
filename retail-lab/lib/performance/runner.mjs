import { randomUUID } from 'node:crypto'
import { COOKIE } from '../migration/policy.mjs'
import { networks,validPair } from './settings.mjs'

const id=()=>randomUUID().replaceAll('-','')

// Installed before the document parses. A streamed subtree can arrive in a hidden container.
function instrument(){
 const marks=window.benchMarks={}
 const observer=new MutationObserver(()=>{
  const now=performance.now()
  for(const [key,selector] of Object.entries({
   product:'[data-product-heading]',picker:'[data-mounted]',delivery:'[data-fulfillment-status="resolved"]'
  })){
   const node=document.querySelector(selector)
   if(node&&!node.closest('[hidden]'))marks[key]??=Math.round(now)
  }
  if(marks.product&&marks.picker&&marks.delivery)observer.disconnect()
 })
 observer.observe(document,{subtree:true,childList:true,attributes:true})
 new PerformanceObserver(list=>{
  for(const entry of list.getEntries()){
   marks.lcp=Math.round(entry.startTime)
   const node=entry.element
   const region=node?.closest('[data-fulfillment-status]')?.dataset.fulfillmentStatus
   marks.element=(node?.tagName||'Unknown')+(region?' · delivery '+region:node?.closest('.buy-panel')?' · size picker':'')
  }
 }).observe({type:'largest-contentful-paint',buffered:true})
}

function collect(){
 const nav=performance.getEntriesByType('navigation')[0]
 const resources=performance.getEntriesByType('resource')
 const scripts=resources.filter(r=>new URL(r.name).pathname.endsWith('.js'))
 if(!scripts.length||!nav.encodedBodySize)throw Error('Incomplete navigation measurements')
 const sum=field=>scripts.reduce((n,r)=>n+r[field],0)
 return {...window.benchMarks,ttfb:Math.round(nav.responseStart),
  fcp:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime)||null,
  html:nav.encodedBodySize,js:sum('encodedBodySize'),transfer:sum('transferSize'),
  cachedScripts:scripts.filter(s=>s.transferSize===0).length,scripts:scripts.length,
  heading:document.querySelector('h1')?.textContent,price:document.querySelector('strong')?.textContent,
  store:document.querySelector('.delivery h2')?.textContent}
}

async function visit(browser,base,router,settings,trace){
 const {catalog,assets,contract,scenario,network}=settings
 const scope=id(),run=id()
 const target=(test,cache,delay)=>base+'/bench/'+router+'?'+new URLSearchParams({run:test,scope:cache,contract,scenario:delay})
 async function open(){
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})
  await context.addCookies([{name:COOKIE.sdd,value:'store-west',url:base},{name:COOKIE.preferred,value:'store-north',url:base}])
  return context
 }
 let context=await open()
 try{
  if(catalog==='warm'||assets==='warm'){
   const primer=await context.newPage()
   const response=await primer.goto(target(id(),catalog==='warm'?scope:id(),'fast'),{timeout:20000})
   if(!response?.ok())throw Error('Could not prime product')
   await primer.locator('[data-mounted]').waitFor({timeout:8000})
   await primer.close()
   if(assets==='cold'){
    await context.close()
    context=await open()
   }
  }
  const page=await context.newPage()
  page.setDefaultTimeout(8000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const profile=networks[network]
  if(profile.down){
   const session=await context.newCDPSession(page)
   await session.send('Network.enable')
   await session.send('Network.emulateNetworkConditionsByRule',{offline:false,matchedNetworkConditions:[{
    urlPattern:'',latency:profile.latency,downloadThroughput:profile.down*125000,uploadThroughput:profile.up*125000
   }]})
  }
  await page.addInitScript(instrument)
  const response=await page.goto(target(run,scope,scenario),{timeout:25000})
  if(!response?.ok())throw Error('Product request failed')
  await page.waitForFunction(()=>window.benchMarks.picker&&window.benchMarks.product&&window.benchMarks.delivery)
  // Allow Chromium to report buffered paint entries before issuing the first input.
  await page.waitForTimeout(300)
  const sample=await page.evaluate(collect)
  await page.getByRole('combobox').selectOption('M')
  await page.getByText('Selection · atlas / M').waitFor()
  const events=trace(run)
  const count=kind=>events.filter(e=>e.kind===kind).length
  const at=kind=>events.find(e=>e.kind===kind)?.at
  const cache=events.find(e=>e.kind==='page:start')?.cache
  if(errors.length||sample.heading!=='Atlas Jacket'||sample.price!=='USD 89'||sample.store!=='store-west'||
     count('page:start')!==1||count('location:ready')!==1||count('location:start')!==1||
     cache!==(catalog==='warm'?'hit':'miss'))throw Error('Fixture parity check failed')
  return {...sample,cache,reads:cache==='hit'?0:1,locationCalls:count('location:start'),
   locationStart:at('location:start'),locationEnd:at('location:ready'),pageStart:at('page:start'),pageEnd:at('page:ready')}
 }finally{await context.close().catch(()=>{})}
}

// One bounded pair at a time. Never accept a caller-supplied target, port or cookie.
export function benchmark(port,trace){
 let busy=false
 return async function runPair(settings,res){
  if(!validPair(settings))return [400,{error:'Unknown benchmark settings.'}]
  if(busy)return [409,{error:'Another pair is running. Wait for it to finish, then try again.'}]
  busy=true
  let browser
  const close=()=>browser?.close().catch(()=>{})
  res.once('close',close)
  try{
   const {chromium}=await import('playwright')
   browser=await chromium.launch({timeout:15000})
   if(res.destroyed)return [499,{}]
   const pair={first:settings.first,chromium:browser.version()}
   const order=settings.first==='pages'?['pages','app']:['app','pages']
   for(const router of order)pair[router]=await visit(browser,'http://127.0.0.1:'+port,router,settings,trace)
   return [200,pair]
  }catch(error){
   if(!res.destroyed)console.error('Performance lab:',error.message)
   return [503,{error:browser?'Capture failed. Check the local fixture logs and run again.':'Chromium unavailable. Install the lab dependencies and run npx playwright install chromium in retail-lab, then restart the fixture.'}]
  }finally{
   res.off('close',close)
   await close()
   busy=false
  }
 }
}
