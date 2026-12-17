import 'server-only'
import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { randomUUID } from 'node:crypto'
import { parseOptions } from '../../../lib/migration/composition.mjs'
import { COOKIE } from '../../../lib/migration/policy.mjs'
import { createSnapshot } from '../../../migration/reference/context.mjs'
import { recordContext,resolveDelivery,service } from '../../../lib/migration/operations.mjs'
import { normalizeComposition,readPageDocument } from '../../../lib/page-contract.mjs'
import './preview.css'

function locationView({id,kind},result){
 const offer=kind==='local-offer'
 const ready=result.status==='resolved'
 const text=ready
  ?offer?(result.storeId==='store-west'?'West · Free gift wrapping':'Local pickup · Free tote'):'Same-day · '+result.storeId
  :result.status==='unresolved'?'Choose a store':offer?'Offer unavailable':'Delivery unavailable'
 return <div data-part={id} data-status={result.status}>
  <small>{offer?'LOCAL OFFER':'DELIVERY'}</small><b>{text}</b>
 </div>
}

async function Location({block,delivery}){
 return locationView(block,await delivery)
}

function rejected(message){
 return <div className="cp" data-rejected={message}><h1>Product withheld</h1><p>{message}</p></div>
}

export default async function Render({searchParams,Registry,owner}){
 const query=await searchParams
 const options=parseOptions({...query,registry:owner})
 if(!options||typeof query.run!=='string'||!/^[a-f0-9-]{36}$/.test(query.run))notFound()
 const {contract,scenario,session,order,release,wait}=options
 const entries=session==='cookies'?(await cookies()).getAll():[
  {name:COOKIE.preferred,value:session==='empty'?null:'store-north'},
  {name:COOKIE.sdd,value:session==='sdd'?'store-west':null}
 ]
 const context={...createSnapshot(entries,randomUUID),traceId:query.run}
 await recordContext(query.run,context)
 const delivery=resolveDelivery(context,scenario)
 const location=contract==='coupled'?await delivery:undefined
 const response=await service('page',{run:query.run,contract,sku:'atlas',location,layout:{order,release}})
 if(!response.ok)return rejected(location?.status==='unavailable'?
  'This page API needs a location decision. No product facts were released.':'The page service rejected this request.')
 let model
 try{
  const {sku,name,price,currency,sizes,blocks}=normalizeComposition(await readPageDocument(response),'atlas')
  model={sku,name,price,currency,sizes,blocks}
 }catch(error){
  await delivery
  return rejected('Invalid configuration · '+error.message)
 }

 const ready=location||(wait==='page'?await delivery:null)
 const slots={}
 for(const block of model.blocks){
  if(!['delivery','local-offer'].includes(block.kind))continue
  slots[block.kind]=ready?locationView(block,ready):
   <Suspense fallback={<div data-pending={block.id} aria-busy="true">
    <small>{block.kind==='delivery'?'DELIVERY':'LOCAL OFFER'}</small>Checking store…
   </div>}>
    <Location block={block} delivery={delivery}/>
   </Suspense>
 }
 return <div className="cp" data-owner={owner}>
  <Registry model={model} slots={slots}/>
 </div>
}
