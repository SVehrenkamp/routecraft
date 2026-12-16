import { fixture } from '../fixture.mjs'
import { PRIVATE_SENTINEL, LOCATION_DELAY_MS, deliveryFor, validStore } from './policy.mjs'

export function migrationFixture(){
 const runs=new Map()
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
 return async function handle(req,res,url){
  if(!url.pathname.startsWith('/migration/'))return false
  try{
   if(req.method==='GET' && url.pathname.startsWith('/migration/runs/')){
    const id=url.pathname.slice('/migration/runs/'.length)
    if(!validRun(id)){send(res,400,{error:'Invalid trace ID'});return true}
    const run=runs.get(id)
    send(res,200,{startedAt:run?.startedAt,events:run?.events||[]});return true
   }
   if(req.method!=='POST'){send(res,405,{error:'POST required'});return true}
   const data=await body(req)
   if(url.pathname==='/migration/event'){
    if(!['context-created','browser-observer','location:timeout','location:unavailable'].includes(data.kind))throw Error('Invalid event')
    const details=data.kind==='context-created'?{persona:data.persona==='member'?'member':'anonymous',visitorSource:['account','cookie','request'].includes(data.visitorSource)?data.visitorSource:'request'}:{}
    record(data.run,data.kind,details)
    send(res,200,{recorded:true});return true
   }
   if(url.pathname==='/migration/location'){
    record(data.run,'location:start')
    const delay=data.scenario==='fast'?40:data.scenario==='timeout'?3000:data.scenario==='unavailable'?80:LOCATION_DELAY_MS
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
    record(data.run,'page:start',{contract})
    const result=fixture(data.sku)
    later(res,140,()=>{
     record(data.run,'page:ready',{contract})
     send(res,result.status,result.status===200?{...result.data,internal:{visitorToken:PRIVATE_SENTINEL}}:result.data)
    });return true
   }
   send(res,404,{error:'Unknown fixture operation'})
  }catch{if(!res.headersSent)send(res,400,{error:'Invalid fixture request'})}
  return true
 }
}
