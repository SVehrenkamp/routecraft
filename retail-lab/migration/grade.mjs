import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { createServer as createNetServer } from 'node:net'
import { createHash,randomUUID } from 'node:crypto'
import { readFile,mkdir,writeFile,open,rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { readMarkup } from '../lib/migration/timeline.mjs'
import { verifySummit } from './verify-summit.mjs'
import { verifyLocation } from './verify-location.mjs'
import { verifyTimeline } from './verify-timeline.mjs'
import { verifySeo } from './verify-seo.mjs'
import { verifyCache } from './verify-cache.mjs'
import { verifyImports } from './verify-imports.mjs'
import { verifyCart } from './verify-cart.mjs'
import { verifyComposition } from './verify-composition.mjs'
import { verifyNavigation } from './verify-navigation.mjs'
import { verifyPerformance } from './verify-performance.mjs'
import { verifyForge } from './verify-forge.mjs'
import { verifyForgeQuery } from './verify-forge-query.mjs'
import { verifyForgeCache } from './verify-forge-cache.mjs'
import { verifyForgeConfig } from './verify-forge-config.mjs'
import { verifyForgeCart } from './verify-forge-cart.mjs'
import { verifyForgeNavigation } from './verify-forge-navigation.mjs'
import { verifyProductDocument,verifyRecovery } from './verify-recovery.mjs'
import Sequence from './course-contract.cjs'
import { assessContext,assessModel,check } from './assess.mjs'
import { createFixtureServer } from '../lib/fixture-server.mjs'
import { COOKIE,PRIVATE_SENTINEL } from '../lib/migration/policy.mjs'

const lab=fileURLToPath(new URL('../',import.meta.url))
const args=process.argv.slice(2),reference=args.includes('--reference'),verify=args.includes('--verify')
const summit=args.length===1 && args[0]==='--summit'
const option=args.find(value=>value.startsWith('--mission='))?.slice(10)||'all'
const maximum=option==='all'?12:Number(option)
if(![9,10,11,12].includes(maximum) || !summit && args.some(arg=>!['--reference','--verify'].includes(arg)&&!/^--mission=(9|10|11|12|all)$/.test(arg))){
 console.error('Usage: npm run migration:grade -- --mission=9|10|11|12|all [--reference] [--verify]');process.exit(2)
}
if(verify&&!reference){console.error('--verify requires --reference and never produces course evidence.');process.exit(2)}
const implementation=reference?'reference':'workspace',results=[]
const sourceFiles=summit?['product.jsx','purchase.mjs']:['context.mjs','request-context.js','model.mjs','product-view.jsx','experience.jsx']
async function sourceDigest(){
 const hash=createHash('sha256')
 for(const file of sourceFiles){hash.update(file);hash.update(await readFile(join(lab,summit?'capstone':'migration',implementation,file)))}
 return hash.digest('hex')
}
let app,fixture,browser,lock,cleaned=false
const lockPath=join(lab,'.migration-grade.lock')
async function cleanup(){
 if(cleaned)return;cleaned=true
 await browser?.close().catch(()=>{})
 if(app&&app.exitCode===null){
  app.kill('SIGTERM')
  await Promise.race([once(app,'exit'),new Promise(resolve=>setTimeout(resolve,2000))])
  if(app.exitCode===null)app.kill('SIGKILL')
 }
 if(fixture){fixture.closeAllConnections();await new Promise(resolve=>fixture.close(resolve))}
 if(lock){await lock.close();await rm(lockPath,{force:true})}
}
async function interrupted(){await cleanup();process.exit(130)}
process.once('SIGINT',interrupted);process.once('SIGTERM',interrupted)
const json=async response=>{assert.equal(response.ok,true,'The local service must respond successfully.');return response.json()}
const cookie=values=>Object.entries(values).map(([key,value])=>key+'='+value).join('; ')
const defaultCookie=cookie({[COOKIE.preferred]:'store-north',[COOKIE.sdd]:'store-west',[COOKIE.visitor]:'lab-anonymous'})
let base,origin
const route=(mode,contract='independent',scenario='slow',run=randomUUID(),sku='atlas')=>base+'/migration/'+mode+'/'+sku+'?'+new URLSearchParams({contract,scenario,run})
const events=async run=>(await json(await fetch(origin+'/migration/runs/'+run))).events

export async function readProductStream(address,headers={}){
 const start=performance.now(),response=await fetch(address,{headers,signal:AbortSignal.timeout(20000)})
 return {status:response.status,...await readMarkup(response,()=>performance.now()-start)}
}

async function buildAndStart(){
 const portProbe=createNetServer()
 await new Promise((resolve,reject)=>{portProbe.once('error',reject);portProbe.listen(0,'127.0.0.1',resolve)})
 const port=portProbe.address().port;await new Promise(resolve=>portProbe.close(resolve))
 fixture=createFixtureServer(port)
 await new Promise((resolve,reject)=>{fixture.once('error',reject);fixture.listen(0,'127.0.0.1',resolve)})
 origin='http://127.0.0.1:'+fixture.address().port;base='http://127.0.0.1:'+port
 const env={...process.env,NEXT_TELEMETRY_DISABLED:'1',ROUTECRAFT_MIGRATION_BUILD:'1',ROUTECRAFT_FIXTURE_ORIGIN:origin,ROUTECRAFT_INSPECT_PORT:String(port)}
 const next=join(lab,'node_modules/next/dist/bin/next')
 console.log('\nBuilding the isolated production app (.next-migration)…')
 const build=spawn(process.execPath,[next,'build'],{cwd:lab,env,stdio:['ignore','pipe','pipe']});app=build
 let output=''
 for(const stream of [build.stdout,build.stderr])stream.on('data',chunk=>{output=(output+chunk).slice(-20000)})
 const [code]=await once(build,'exit')
 if(code!==0)throw Error('The edited application did not build:\n'+output)
 app=spawn(process.execPath,[next,'start','-H','127.0.0.1','-p',String(port)],{cwd:lab,env,stdio:['ignore','pipe','pipe']})
 output=''
 for(const stream of [app.stdout,app.stderr])stream.on('data',chunk=>{output=(output+chunk).slice(-20000)})
 let ready=false
 for(let attempt=0;attempt<100;attempt++){
  if(app.exitCode!==null)throw Error('The isolated app stopped:\n'+output)
  try{if((await fetch(base+'/migration',{signal:AbortSignal.timeout(500)})).ok){ready=true;break}}catch{}
  await new Promise(resolve=>setTimeout(resolve,100))
 }
 if(!ready)throw Error('The isolated app did not become ready:\n'+output)
}

async function requestReuse(){
 const run=randomUUID()
 const sample=await readProductStream(route(implementation,'independent','slow',run),{cookie:defaultCookie})
 assert.equal(sample.status,200)
 const trace=await events(run)
 assert.equal(trace.filter(event=>event.kind==='context-created').length,1,'Export one shared React cache wrapper for the cookie snapshot.')
 assert.equal(trace.find(event=>event.kind==='context-created').visitorSource,'cookie')
 assert.equal(trace.filter(event=>event.kind==='page:start').length,1,'Metadata and the page must share one page API read.')
 const response=await fetch(base+'/migration/session',{method:'POST',redirect:'manual',body:new URLSearchParams({implementation,persona:'anonymous',preferred:'store-north',sdd:'store-west',visitor:'rotate'})})
 assert.equal(response.status,303)
 const cookies=response.headers.getSetCookie()
 const preferred=cookies.find(value=>value.startsWith(COOKIE.preferred+'=')),sdd=cookies.find(value=>value.startsWith(COOKIE.sdd+'='))
 assert.match(preferred,/Max-Age=/i,'The preferred-store hint is persistent.')
 assert.doesNotMatch(sdd,/Max-Age=|Expires=/i,'The SDD store is a session cookie.')
 assert.equal(sample.html.includes('lab-anonymous'),false,'Raw visitor IDs must not be serialized into the page.')
 const missingRun=randomUUID()
 await readProductStream(route(implementation,'independent','slow',missingRun),{cookie:cookie({[COOKIE.preferred]:'store-north',[COOKIE.sdd]:'store-west'})})
 const missing=await events(missingRun),snapshots=missing.filter(event=>event.kind==='context-created')
 assert.equal(snapshots.length,1,'A missing visitor cookie must not generate separate snapshots for each consumer.')
 assert.equal(snapshots[0].visitorSource,'request')
 console.log('  Observed one context creation and one page read; cookie lifetimes differ.')
}
async function publicTransfer(){
 const sample=await readProductStream(route(implementation),{cookie:defaultCookie})
 assert.equal(sample.status,200)
 assert.notEqual(sample.productAt,null,'The product must have real HTML markup.')
 assert.equal(sample.html.includes(PRIVATE_SENTINEL),false,'Private fixture fields leaked in HTML/RSC props.')
 assert.equal(sample.html.includes('extra public data'),false,'Unused merchandising leaked in the response.')
}
async function browserChecks(){
 const {chromium}=await import('@playwright/test')
 browser=await chromium.launch({headless:true})
 const context=await browser.newContext(),page=await context.newPage(),requests=[]
 await context.addCookies(Object.entries({[COOKIE.preferred]:'store-north',[COOKIE.sdd]:'store-west',[COOKIE.visitor]:'lab-anonymous'}).map(([name,value])=>({name,value,url:base})))
 page.on('request',request=>{if(new URL(request.url()).pathname==='/api/migration/snapshot')requests.push(request.url())})
 await page.goto(route(implementation),{waitUntil:'networkidle'})
 await page.getByRole('heading',{name:'Atlas Jacket',exact:true}).waitFor()
 await page.evaluate(()=>window.dispatchEvent(new Event('visibilitychange')))
 // A same-origin response barrier drains requests started by the focus event.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
 await page.waitForLoadState('networkidle')
 await record('no-browser-query',()=>assert.equal(requests.length,0,'The target still has a page-query observer on mount/focus.'))
 await page.getByRole('combobox',{name:'Size',exact:true}).selectOption('M')
 await page.getByRole('link',{name:'Switch product',exact:true}).click()
 await page.getByRole('heading',{name:'Alpine Parka',exact:true}).waitFor()
 await record('selection-reset',async()=>{
  assert.equal(await page.getByRole('combobox',{name:'Size',exact:true}).inputValue(),'','Key the local control by product identity.')
  assert.equal(await page.getByRole('status').filter({hasText:'Select an available size.'}).count(),1,'The new product must not retain the previous size.')
 })
 await context.close()
}
async function record(id,exercise){const result=await check(id,exercise);results.push(result);console.log((result.passed?'  PASS ':'  FAIL ')+id+(result.detail?'\n    '+result.detail:''))}
async function verifyWorkbench(){
 for(const viewport of [{width:1280,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport}),page=await context.newPage(),errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'/migration')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'The workbench should fit the viewport.')
  await page.getByRole('combobox',{name:'Implementation',exact:true}).selectOption('reference')
  await page.getByRole('combobox',{name:'Location service',exact:true}).selectOption('unavailable')
  await page.getByRole('combobox',{name:'Visitor attribution',exact:true}).selectOption('missing')
  await page.getByRole('combobox',{name:'Session SDD store',exact:true}).selectOption('store-east')
  await page.getByRole('button',{name:'Launch this request',exact:true}).click()
  assert.equal(new URL(page.url()).origin,base,'The session redirect must preserve the cookie origin.')
  await page.getByRole('heading',{name:'Atlas Jacket',exact:true}).waitFor()
  await page.getByRole('heading',{name:'Delivery availability is temporarily unavailable',exact:true}).waitFor()
  const cookies=await context.cookies()
  assert.equal(cookies.find(value=>value.name===COOKIE.sdd).expires,-1)
  assert.equal(cookies.some(value=>value.name===COOKIE.visitor),false)
  await page.getByRole('button',{name:'Read the trace',exact:true}).click()
  await page.getByRole('status').filter({hasText:'recorded events'}).waitFor()
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'The product and trace should fit the viewport.')
  await page.getByRole('link',{name:'Change the scenario',exact:true}).click()
  await page.getByRole('combobox',{name:'Implementation',exact:true}).selectOption('reference')
  await page.getByRole('combobox',{name:'Demo persona',exact:true}).selectOption('member-a')
  await page.getByRole('combobox',{name:'Visitor attribution',exact:true}).selectOption('rotate')
  await page.getByRole('combobox',{name:'Session SDD store',exact:true}).selectOption('store-east')
  await page.getByRole('button',{name:'Launch this request',exact:true}).click()
  await page.getByRole('heading',{name:'store-east',exact:true}).waitFor()
  assert.equal(new URL(page.url()).origin,base)
  assert.match(await page.locator('.context-strip').innerText(),/Persona\s+member\s+Visitor source\s+account/)
  await page.getByRole('button',{name:'Read the trace',exact:true}).click()
  await page.getByRole('status').filter({hasText:'recorded events'}).waitFor()
  const run=new URL(page.url()).searchParams.get('run'),trace=await events(run)
  assert.equal(trace.find(event=>event.kind==='context-created').visitorSource,'account')
  assert.equal(trace.find(event=>event.kind==='location:ready').storeId,'store-east')
  assert.deepEqual(errors,[])
  await context.close()
 }
}
async function streamingChecks(){
 await record('independent-stream',async()=>{
  const sample=await readProductStream(route(implementation),{cookie:defaultCookie})
  assert.equal(sample.status,200)
  assert.equal(sample.pendingBeforeDelivery,true,'Expose a meaningful pending fulfillment state.')
  assert.notEqual(sample.productAt,null)
  assert.notEqual(sample.deliveryAt,null)
  assert(sample.productAt<sample.deliveryAt,'The product still waits for independent location work. Move the await beneath Suspense.')
  console.log('  Origin stream: product '+sample.productAt+' ms; fulfillment '+sample.deliveryAt+' ms (not LCP).')
 })
 await record('coupled-gate',async()=>{
  const run=randomUUID(),sample=await readProductStream(route(implementation,'coupled','slow',run),{cookie:defaultCookie}),trace=await events(run)
  const location=trace.find(event=>event.kind==='location:ready'),page=trace.find(event=>event.kind==='page:start')
  assert.equal(sample.status,200);assert(location&&page)
  assert(page.at>=location.at,'A coupled request must not claim independent public facts.')
  assert(sample.productAt>=900,'The controlled 1,000 ms location dependency should gate the coupled product.')
 })
 await record('delivery-failure',async()=>{
  for(const scenario of ['timeout','unavailable']){
   const sample=await readProductStream(route(implementation,'independent',scenario),{cookie:defaultCookie})
   assert.equal(sample.status,200,'An independent delivery failure must not erase the product.')
   assert.notEqual(sample.productAt,null)
   assert.match(sample.html,/<section\b[^>]*data-fulfillment-status="unavailable"/)
  }
 })
 await record('session-isolation',async()=>{
  const address=route(implementation),north=await readProductStream(address,{cookie:cookie({[COOKIE.preferred]:'store-north',[COOKIE.sdd]:'store-east',[COOKIE.visitor]:'lab-same-visitor'})})
  const south=await readProductStream(address,{cookie:cookie({[COOKIE.preferred]:'store-south',[COOKIE.sdd]:'store-west',[COOKIE.visitor]:'lab-same-visitor'})})
  assert.match(north.html,/<h2>store-east<\/h2>/)
  assert.match(south.html,/<h2>store-west<\/h2>/,'Request context must not be a process-wide cache keyed by visitor ID.')
 })
}

try{
 lock=await open(lockPath,'wx').catch(()=>{throw Error('Another migration grader may be running. If it stopped unexpectedly, remove retail-lab/.migration-grade.lock and retry.')})
 const digest=await sourceDigest()
 if(summit){
  await buildAndStart()
  const {chromium}=await import('@playwright/test')
  browser=await chromium.launch({headless:true})
  const report=await verifySummit({base,origin,browser,events,readProductStream},implementation)
  assert.equal(await sourceDigest(),digest,'Workspace changed while grading. Run again.')
  const receipt=Sequence.summit.receipt({format:'routecraft-summit-1',implementation,completedAt:new Date().toISOString(),sourceDigest:digest,...report})
  const path=join(lab,'evidence','summit.json')
  await mkdir(join(lab,'evidence'),{recursive:true})
  await writeFile(path,JSON.stringify(receipt,null,2)+'\n')
  const score=report.checks.filter(c=>c.passed).length
  console.log(score+'/'+report.checks.length+' Summit Pass gates passed. Import '+path+' into the workshop.')
  if(score!==report.checks.length)process.exitCode=1
 }else{
 const context=await import('./'+implementation+'/context.mjs'),model=await import('./'+implementation+'/model.mjs')
 console.log('\nThe Crossing · '+implementation+' · through mission '+maximum)
 results.push(...await assessContext(context.createSnapshot))
 if(maximum>=10)results.push(...await assessModel(model.projectPage))
 for(const result of results)console.log((result.passed?'  PASS ':'  FAIL ')+result.id+(result.detail?'\n    '+result.detail:''))
 if(results.every(result=>result.passed)){
  await buildAndStart()
  await record('request-reuse',requestReuse)
  if(maximum>=10)await record('public-transfer',publicTransfer)
  if(maximum>=11)await browserChecks()
  if(maximum>=12)await streamingChecks()
  if(verify){
   await record('summit-capstone',async()=>{
    const env={base,origin,browser,events,readProductStream}
    const completed=await verifySummit(env,'reference')
    assert(completed.checks.every(c=>c.passed),'Reference capstone must pass every gate.')
    const initial=await verifySummit(env,'starter')
    assert(initial.checks.filter(c=>!c.passed).length>=5,'Starter must expose independent regressions.')
   })
   await record('workbench-controls',verifyWorkbench)
   await record('location-and-identity',()=>verifyLocation(browser,base))
   await record('request-timeline',()=>verifyTimeline(browser,base))
   await record('forge-waterfall',()=>verifyForge(browser,base))
   await record('forge-query',()=>verifyForgeQuery(browser,base))
   await record('forge-cache',()=>verifyForgeCache(browser,base))
   await record('forge-config',()=>verifyForgeConfig(browser,base))
   await record('forge-cart',()=>verifyForgeCart(browser,base))
   await record('forge-navigation',()=>verifyForgeNavigation(browser,base))
   await record('seo-inspector',()=>verifySeo(browser,base))
   await record('cache-inspector',()=>verifyCache(browser,base))
   await record('client-imports',()=>verifyImports(browser,base))
   await record('transaction-consistency',()=>verifyCart(browser,base))
   await record('configuration-rendering',()=>verifyComposition(browser,base))
   await record('navigation-lifecycle',()=>verifyNavigation(browser,base))
   await record('performance-engineering',()=>verifyPerformance(browser,base))
   await record('catalog-recovery',()=>verifyRecovery(browser,base,events))
   await record('product-without-js',()=>verifyProductDocument(browser,base))
   const starterContext=await import('./starter/context.mjs'),starterModel=await import('./starter/model.mjs')
   await record('grader-rejects-starter',async()=>{
    assert([...await assessContext(starterContext.createSnapshot),...await assessModel(starterModel.projectPage)].every(result=>!result.passed))
    const sample=await readProductStream(route('starter'),{cookie:defaultCookie})
    assert.equal(sample.pendingBeforeDelivery,false,'The broad-await starter should fail the independent-stream criterion.')
    assert.equal(sample.html.includes(PRIVATE_SENTINEL),true,'The starter should demonstrate the raw-prop leak.')
   })
  }
 }
 assert.equal(await sourceDigest(),digest,'Source changed while grading. Run the grader again against one stable snapshot.')
 if(!verify){
  await mkdir(join(lab,'evidence'),{recursive:true})
  for(const stage of Sequence.stages.filter(stage=>stage.number<=maximum)){
   const required=Sequence.stages.filter(prior=>prior.number<=stage.number).flatMap(prior=>prior.checks.map(([id])=>id))
   if(!required.every(id=>results.some(result=>result.id===id&&result.passed)))continue
   const receipt={format:'routecraft-migration-evidence-1',suiteVersion:1,implementation,missionId:stage.uid,completedAt:new Date().toISOString(),sourceDigest:digest,checks:stage.checks.map(([id])=>({id,passed:true}))}
   const path=join(lab,'evidence',(reference?'reference-':'mission-')+stage.number+'.json')
   await writeFile(path,JSON.stringify(receipt,null,2)+'\n');console.log('\nEvidence: '+path)
  }
 }
 if(results.some(result=>!result.passed))process.exitCode=1
 console.log('\n'+results.filter(result=>result.passed).length+'/'+results.length+' behavioral checks passed.'+(reference?' Reference runs do not unlock course labs.':''))
 }
}catch(error){console.error('\n'+error.message);process.exitCode=1}
finally{await cleanup()}
