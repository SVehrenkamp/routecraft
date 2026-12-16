import { DELIVERY_BUDGET_MS } from './policy.mjs'

export const fixtureOrigin=()=>process.env.ROUTECRAFT_FIXTURE_ORIGIN||'http://127.0.0.1:4191'
export async function service(path,data,timeout=4000){
 return fetch(fixtureOrigin()+'/migration/'+path,{
  method:'POST',cache:'no-store',headers:{'content-type':'application/json'},
  body:JSON.stringify(data),signal:AbortSignal.timeout(timeout)
 })
}
export async function recordContext(run,context){
 const res=await service('event',{run,kind:'context-created',persona:context.persona,visitorSource:context.visitor.source})
 if(!res.ok)throw Error('The local fixture service is unavailable')
}

export function inputs(query){
 return {contract:query.contract==='coupled'?'coupled':'independent',scenario:['fast','slow','timeout','unavailable'].includes(query.scenario)?query.scenario:'slow',run:typeof query.run==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(query.run)?query.run:''}
}

export async function resolveDelivery(context,scenario){
 try{
  const response=await service('location',{run:context.traceId,scenario,preferredStoreId:context.preferredStoreId,sddStoreId:context.sddStoreId},DELIVERY_BUDGET_MS)
  if(!response.ok)return {status:'unavailable',reason:'service failure',message:'The product remains available. Try checking delivery again later.'}
  return await response.json()
 }catch(error){
  const timeout=['TimeoutError','AbortError'].includes(error.name)
  await service('event',{run:context.traceId,kind:timeout?'location:timeout':'location:unavailable'})
  return {status:'unavailable',reason:timeout?'time budget exceeded':'service failure',message:'The product remains available. Delivery could not be confirmed within this request.'}
 }
}

export function requestPage(run,contract,sku,location){
 return service('page',{run,contract,sku,location})
}
