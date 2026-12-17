import 'server-only'
import { cache } from 'react'
import { readPageDocument } from '../page-contract.mjs'
import { implementations } from './implementations'
import { resolveDelivery,requestPage } from './operations.mjs'
export { inputs } from './operations.mjs'

export const loadDelivery=cache(async(implementation,scenario,run)=>{
 const context=await implementations[implementation].getRequestContext(run)
 return resolveDelivery(context,scenario)
})
export const loadModel=cache(async(implementation,contract,sku,scenario,run)=>{
 const adapter=implementations[implementation],context=await adapter.getRequestContext(run)
 const location=contract==='coupled'?await loadDelivery(implementation,scenario,run):undefined
 const response=await requestPage(context.traceId,contract,sku,location)
 if(response.status===404)return null
 if(!response.ok)throw Error('The page contract could not return product facts')
 return adapter.projectPage(await readPageDocument(response),sku)
})
