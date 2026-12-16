import 'server-only'
import { cache } from 'react'
import { service } from './service'
import { implementations } from './implementations'
import { DELIVERY_BUDGET_MS } from './policy.mjs'

export function inputs(query){
 return {contract:query.contract==='coupled'?'coupled':'independent',scenario:['slow','timeout','unavailable'].includes(query.scenario)?query.scenario:'slow',run:typeof query.run==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(query.run)?query.run:''}
}
export const loadDelivery=cache(async(implementation,scenario,run)=>{
 const context=await implementations[implementation].getRequestContext(run)
 try{
  const response=await service('location',{run:context.traceId,scenario,preferredStoreId:context.preferredStoreId,sddStoreId:context.sddStoreId},DELIVERY_BUDGET_MS)
  if(!response.ok)return {status:'unavailable',reason:'service failure',message:'The product remains available. Try checking delivery again later.'}
  return await response.json()
 }catch(error){
  const timeout=['TimeoutError','AbortError'].includes(error.name)
  await service('event',{run:context.traceId,kind:timeout?'location:timeout':'location:unavailable'})
  return {status:'unavailable',reason:timeout?'time budget exceeded':'service failure',message:'The product remains available. Delivery could not be confirmed within this request.'}
 }
})
export const loadModel=cache(async(implementation,contract,sku,scenario,run)=>{
 const adapter=implementations[implementation],context=await adapter.getRequestContext(run)
 const location=contract==='coupled'?await loadDelivery(implementation,scenario,run):undefined
 const response=await service('page',{run:context.traceId,contract,sku,location})
 if(response.status===404)return null
 if(!response.ok)throw Error('The page contract could not return product facts')
 return adapter.projectPage(await response.json(),sku)
})
