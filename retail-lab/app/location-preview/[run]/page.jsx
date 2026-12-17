import { Suspense } from 'react'
import { readVisit } from '../context'
import { cacheable, effective } from '../../../lib/migration/location-plan.mjs'
import { normalize, readPageDocument } from '../../../lib/page-contract.mjs'
import { recordContext, resolveDelivery, service } from '../../../lib/migration/operations.mjs'
import { Outcome, Pending } from './delivery'
import BrowserDelivery from './browser'
import './preview.css'

async function Delivery({promise}){
  return <Outcome result={await promise}/>
}

export default async function Preview({params}){
  const {run}=await params
  const visit=await readVisit(run)
  if(!visit)return <p data-observe="error">Session changed. Run a new visit.</p>
  const {options,context}=visit
  const mode=effective(options)
  await recordContext(run,context)
  const promise=mode==='browser'?null:resolveDelivery(context,options.scenario)
  const location=mode==='serial'?await promise:undefined
  const response=await service('page',{run,contract:options.contract,sku:'atlas',
    benchmark:cacheable(options)?run:undefined,location:cacheable(options)?undefined:location})
  if(!response.ok){
    if(response.status===503&&location?.status==='unavailable')
      return <section className="lp" data-observe="blocked"><b>Product temporarily unavailable</b><div>The page service requires location.</div></section>
    return <p data-observe="error">Page service unavailable.</p>
  }
  const item=normalize(await readPageDocument(response),'atlas')
  const resolved=mode==='join'?await promise:location
  return <section className="lp">
    <small>NORTHSTAR　/　{item.sku.toUpperCase()}</small>
    <h1 data-observe="product">{item.name}</h1>
    <strong>{item.currency} {item.price}</strong>
    {resolved?<Outcome result={resolved}/>:mode==='browser'?<BrowserDelivery run={run}/>:
      <Suspense fallback={<Pending hint={mode==='hint'?context.sddStoreId:null}/>}>
        <Delivery promise={promise}/>
      </Suspense>}
  </section>
}
