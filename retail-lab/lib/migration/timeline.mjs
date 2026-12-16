// Only rendered tags count. Matching arbitrary strings also finds escaped RSC props.
export async function readMarkup(response,clock){
 const reader=response.body.getReader(),decoder=new TextDecoder()
 let html='',productAt=null,deliveryAt=null,pendingAt=null,status=null
 for(;;){
  const {value,done}=await reader.read()
  if(done)break
  const at=Math.round(clock())
  html+=decoder.decode(value,{stream:true})
  if(productAt===null && /<h1\b[^>]*data-product-heading=/.test(html))productAt=at
  if(pendingAt===null && /<section\b[^>]*data-fulfillment-status="pending"/.test(html))pendingAt=at
  if(deliveryAt===null){
   const match=html.match(/<section\b[^>]*data-fulfillment-status="(resolved|unresolved|unavailable)"/)
   if(match){deliveryAt=at;status=match[1]}
  }
 }
 html+=decoder.decode()
 return {html,productAt,deliveryAt,pendingAt,deliveryStatus:status,pendingBeforeDelivery:pendingAt!==null && pendingAt<deliveryAt}
}

export function alignTrace(router,contract,{startedAt,events},markup){
 const first=kind=>events.find(event=>event.kind===kind)
 const context=first('context-created'),start=first('location:start')
 const end=events.find(event=>['location:ready','location:timeout','location:unavailable'].includes(event.kind))
 const page=first('page:start'),ready=first('page:ready'),blocked=first('page:blocked')
 if(!startedAt || !context || !start || !end || (!blocked && (!page || !ready)))
  throw Error('Missing local service events. Restart the fixture and run both requests again.')
 if(!blocked && (markup.productAt===null || markup.deliveryAt===null))
  throw Error('Expected product or fulfillment markup is missing. Check the selected renderer.')
 const offset=stamp=>stamp===null?null:stamp-startedAt
 const product=offset(markup.productAt),delivery=offset(markup.deliveryAt)
 if(!blocked && (product<ready.at-5 || delivery<end.at-5))
  throw Error('Clock mismatch. Run the browser and fixture on the same computer.')
 const gated=contract==='coupled'
 // Only assign blocking time when the code actually depends on location.
 const waitFrom=gated?start.at:router==='pages'?ready.at:null
 return {
  router,contract,product,delivery,pending:offset(markup.pendingAt),deliveryStatus:markup.deliveryStatus,
  locationStart:start.at,locationEnd:end.at,locationResult:end.kind.split(':')[1],
  store:end.storeId,persona:context.persona,visitor:context.visitorSource,
  snapshots:events.filter(event=>event.kind==='context-created').length,
  pageStart:page?.at,pageEnd:ready?.at,blocked:blocked?.at,events,
  waitFrom,wait:waitFrom===null?null:Math.max(0,end.at-waitFrom),
  duration:Math.max(product,delivery,events.at(-1).at)
 }
}

export async function capture(router,{contract,scenario},signal){
 const run=crypto.randomUUID()
 const params=new URLSearchParams({contract,scenario,run})
 const path=router==='pages'?'/legacy/atlas':'/migration/'+router+'/atlas'
 if(router==='pages')params.set('timeline','1')
 const response=await fetch(path+'?'+params,{headers:{accept:'text/html'},signal,cache:'no-store'})
 const markup=await readMarkup(response,Date.now)
 const trace=await fetch('/api/migration/trace/'+run,{signal,cache:'no-store'})
 if(!trace.ok)throw Error('The fixture trace is unavailable.')
 return alignTrace(router,contract,await trace.json(),markup)
}

export function stateAt(lane,at){
 if(at>=lane.blocked)return 'Page API blocked'
 if(lane.delivery!==null && at>=lane.delivery && at>=lane.product)return 'Product + delivery result'
 if(lane.product!==null && at>=lane.product)return 'Product HTML received'
 if(at<lane.locationStart && !(at>=lane.pageStart))return 'Reading context'
 if(lane.contract==='coupled' && at<lane.locationEnd)return 'Location gates API'
 if(at>=lane.pageEnd && at<lane.locationEnd && lane.router==='pages')return 'Props wait for location'
 if(at>=lane.pageEnd)return 'Awaiting product HTML'
 return at>=lane.pageStart?'Reading page API':'Waiting for page API'
}
