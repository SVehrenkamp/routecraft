import { createSnapshot } from '../../migration/reference/context.mjs'
import { readPageDocument } from '../page-contract.mjs'
import { inputs,recordContext,resolveDelivery,requestPage } from './operations.mjs'

export async function loadComparison(client,query,params,cookies){
 const {contract,scenario,run}=inputs(params)
 const traceId=run||crypto.randomUUID()
 const entries=Object.entries(cookies).map(([name,value])=>({name,value}))
 const context=createSnapshot(entries,()=> 'lab-'+crypto.randomUUID())
 await recordContext(traceId,context)
 const fulfillment=resolveDelivery({...context,traceId},scenario)
 const product=client.fetchQuery({...query,queryFn:async()=>{
  const location=contract==='coupled'?await fulfillment:undefined
  const response=await requestPage(traceId,contract,'atlas',location)
  if(response.status===503 && location?.status==='unavailable')return null
  if(!response.ok)throw Error('Page service unavailable')
  const {product,blocks,seo}=await readPageDocument(response)
  return {product,blocks,seo}
 }})
 // Even parallel reads hold SSR when both results are required in page props.
 const [data,delivery]=await Promise.all([product,fulfillment])
 return {data,delivery}
}
