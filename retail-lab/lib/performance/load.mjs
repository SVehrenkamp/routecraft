import { createSnapshot } from '../../migration/reference/context.mjs'
import { normalize,readPageDocument } from '../page-contract.mjs'
import { service,resolveDelivery,recordContext } from '../migration/operations.mjs'
import { validLab } from '../migration/cache-policy.mjs'
import { delays } from './settings.mjs'

export async function beginRequest(query,cookies){
 const {run,scope,contract,scenario}=query
 if(!validLab(run)||!validLab(scope)||!['independent','coupled'].includes(contract)||
    typeof scenario!=='string'||!Object.hasOwn(delays,scenario))throw Error('Invalid benchmark')
 const snapshot=createSnapshot(cookies,()=> 'lab-'+crypto.randomUUID())
 await recordContext(run,snapshot)
 const delivery=resolveDelivery({...snapshot,traceId:run},scenario)
 async function product(){
  const location=contract==='coupled'?await delivery:undefined
  const res=await service('page',{run,sku:'atlas',contract,location,benchmark:scope})
  if(!res.ok)throw Error('Page API unavailable')
  const {sku,name,price,currency,sizes,blocks}=normalize(await readPageDocument(res),'atlas')
  return {sku,name,price,currency,sizes,blocks}
 }
 return {product,delivery}
}
