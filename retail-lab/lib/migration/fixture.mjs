import { fixture } from '../fixture.mjs'
import { cacheCatalog } from './cache-fixture.mjs'
import { cartService } from './cart-fixture.mjs'
import { composeDocument } from './composition.mjs'
import { navigationFixture } from './navigation-fixture.mjs'
import { validLab } from './cache-policy.mjs'
import { delays,catalogDelay } from '../performance/settings.mjs'
import { benchmark } from '../performance/runner.mjs'
import { PRIVATE_SENTINEL, LOCATION_DELAY_MS, deliveryFor, validStore } from './policy.mjs'

export function migrationFixture(benchmarkPort){
 const runs=new Map()
 const pair=benchmark(benchmarkPort,id=>runs.get(id)?.events||[])
 const catalog=cacheCatalog()
 const cart=cartService()
 const navigation=navigationFixture()
 const benchmarks=new Map()
 const validRun=id=>typeof id==='string' && /^[a-zA-Z0-9-]{1,80}$/.test(id)
 function record(id,kind,data={}){
  if(!validRun(id))return
  if(!runs.has(id)){
   if(runs.size>=100)runs.delete(runs.keys().next().value)
   runs.set(id,{start:performance.now(),startedAt:Date.now(),events:[]})
  }
  const run=runs.get(id)
  if(run.events.length<100)run.events.push({kind,at:Math.round(performance.now()-run.start),...data})
 }
 function send(res,status,data){res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(data))}
 function later(res,ms,fn){const timer=setTimeout(fn,ms);res.once('close',()=>clearTimeout(timer))}
 async function body(req){
  let text=''
  for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>8192)throw Error('Body too large')}
  const value=JSON.parse(text)
  if(!value || typeof value!=='object' || Array.isArray(value) || !validRun(value.run))throw Error('Invalid request')
  return value
 }
 function catalogRead(id){
  const first=!runs.get(id)?.events.some(event=>event.kind==='catalog:read')
  const result=fixture(first?'outage':'atlas')
  record(id,'catalog:read',{status:result.status})
  return result
 }
 async function handle(req,res,url){
  if(!url.pathname.startsWith('/migration/'))return false
  try{
   if(url.pathname==='/migration/navigation/page'&&req.method==='GET'){
    const data=navigation({run:url.searchParams.get('lab'),sku:url.searchParams.get('sku'),action:'public'})
    if(!data)send(res,404,{error:'Unknown run'})
    else later(res,140,()=>send(res,200,data))
    return true
   }
   if(url.pathname==='/migration/cache/public'&&req.method==='GET'){
    const data=catalog('public',Object.fromEntries(url.searchParams))
    if(!data){send(res,404,{});return true}
    later(res,140,()=>send(res,200,data))
    return true
   }
   if(req.method==='GET' && url.pathname.startsWith('/migration/runs/')){
    const id=url.pathname.slice('/migration/runs/'.length)
    if(!validRun(id)){send(res,400,{error:'Invalid trace ID'});return true}
    const run=runs.get(id)
    send(res,200,{startedAt:run?.startedAt,events:run?.events||[]});return true
   }
   if(req.method!=='POST'){send(res,405,{error:'POST required'});return true}
   const data=await body(req)
   if(url.pathname==='/migration/benchmark'){
    if(req.headers.origin||req.headers['x-routecraft-runner']!=='pair'){send(res,403,{error:'Local runner only'});return true}
    const {run,...settings}=data
    const [status,result]=await pair(settings,res)
    if(!res.destroyed)send(res,status,result)
    return true
   }
   if(url.pathname==='/migration/navigation'){
    const result=navigation(data)
    send(res,result?200:404,result||{error:'Unknown navigation exercise'})
    return true
   }
   if(url.pathname==='/migration/cart'){
    const result=cart(data)
    send(res,result.error?400:200,result)
    return true
   }
   if(url.pathname==='/migration/cache'&&['start','observe','publish','mixed'].includes(data.action)){
    const result=catalog(data.action,data)
    if(!result)send(res,404,{error:'Unknown exercise'})
    else if(data.action==='mixed')later(res,140,()=>send(res,200,result))
    else send(res,200,result)
    return true
   }
   if(url.pathname==='/migration/event'){
    if(!['context-created','browser-observer','location:timeout','location:unavailable'].includes(data.kind))throw Error('Invalid event')
    const details=data.kind==='context-created'?{persona:data.persona==='member'?'member':'anonymous',visitorSource:['account','cookie','request'].includes(data.visitorSource)?data.visitorSource:'request'}:{}
    record(data.run,data.kind,details)
    send(res,200,{recorded:true});return true
   }
   if(url.pathname==='/migration/location'){
    navigation({action:'location',run:data.run})
    record(data.run,'location:start')
    const delay=data.scenario==='fast'?delays.fast:data.scenario==='medium'?delays.medium:data.scenario==='timeout'?3000:data.scenario==='unavailable'?80:LOCATION_DELAY_MS
    later(res,delay,()=>{
     if(data.scenario==='unavailable'){record(data.run,'location:unavailable');send(res,503,{error:'Location service unavailable'});return}
     const result=deliveryFor({preferredStoreId:validStore(data.preferredStoreId),sddStoreId:validStore(data.sddStoreId)})
     record(data.run,'location:ready',{status:result.status,storeId:result.storeId})
     send(res,200,result)
    });return true
   }
   if(url.pathname==='/migration/page'){
    const contract=data.contract==='coupled'?'coupled':'independent'
    if(contract==='coupled' && !['resolved','unresolved'].includes(data.location?.status)){
     record(data.run,'page:blocked',{contract})
     send(res,503,{error:'This contract requires a completed location decision'});return true
    }
    // Each benchmark side has an isolated public cache. Never store its delivery result.
    const key=data.sku==='atlas'&&validLab(data.benchmark)?data.benchmark+':atlas':null
    const cached=key&&benchmarks.get(key)
    record(data.run,'page:start',{contract,...(key?{cache:cached?'hit':'miss'}:{})})
    const result=cached||fixture(data.sku)
    const layout=data.sku==='atlas'&&data.layout
    if(key&&layout)throw Error('Benchmark expects the standard document')
    if(layout)result.data=composeDocument(result.data,layout)
    later(res,cached?catalogDelay.warm:catalogDelay.cold,()=>{
     if(key&&!cached){
      if(benchmarks.size>=64)benchmarks.delete(benchmarks.keys().next().value)
      benchmarks.set(key,result)
     }
     const cms=layout?{version:result.data.version,blocks:result.data.blocks.map(({id,kind})=>({id,kind}))}:{}
     record(data.run,'page:ready',{contract,...cms})
     send(res,result.status,result.status===200?{...result.data,internal:{visitorToken:PRIVATE_SENTINEL}}:result.data)
    });return true
   }
   send(res,404,{error:'Unknown fixture operation'})
  }catch{if(!res.headersSent)send(res,400,{error:'Invalid fixture request'})}
  return true
 }
 return {handle,catalogRead}
}
