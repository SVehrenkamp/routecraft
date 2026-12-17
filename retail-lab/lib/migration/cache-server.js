import 'server-only'
import { randomUUID } from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { normalize,readPageDocument } from '../page-contract.mjs'
import { createSnapshot } from '../../migration/reference/context.mjs'
import { defaultSelection,labCookie,validSelection,catalogTag } from './cache-policy.mjs'
import { COOKIE } from './policy.mjs'
import { fixtureOrigin,resolveDelivery,service } from './operations.mjs'

export async function catalogState(action,lab,market){
 const response=await service('cache',{run:lab,action,lab,market})
 if(response.status===404)return null
 if(!response.ok)throw Error('Catalog diagnostics unavailable')
 return response.json()
}

export async function settings(){
 const jar=await cookies()
 const read=key=>jar.get(labCookie(key))?.value
 const selection={...defaultSelection}
 for(const key of ['account','preferred','sdd','market','mode'])selection[key]=read(key)||selection[key]
 selection.visitor=read('visitor')?'keep':'missing'
 if(!validSelection(selection))throw Error('Invalid cache lab settings')
 return selection
}

const requestContext=cache(async()=>{
 const jar=await cookies()
 const entries=Object.entries(COOKIE).map(([key,name])=>({name,value:jar.get(labCookie(key))?.value}))
 return {...createSnapshot(entries,()=> 'lab-'+randomUUID()),traceId:randomUUID()}
})

async function publicConfig(lab,market){
 const url=fixtureOrigin()+'/migration/cache/public?'+new URLSearchParams({lab,sku:'atlas',market})
 return fetch(url,{cache:'force-cache',next:{tags:[catalogTag(lab,market)],revalidate:300},
  signal:AbortSignal.timeout(4000)})
}

const loadPage=cache(async(lab,market,mode)=>{
 const context=await requestContext()
 const delivery=resolveDelivery(context,'fast')
 const response=mode==='mixed'
  ?await service('cache',{run:lab,lab,market,action:'mixed',store:(await delivery).storeId})
  :await publicConfig(lab,market)
 if(!response.ok)throw Error('Catalog read failed')
 const raw=await readPageDocument(response)
 const model=normalize(raw,'atlas')
 const result=await delivery
 if(raw.market!==market||!Number.isInteger(raw.revision)||!Number.isInteger(raw.read))throw Error('Invalid market response')
 if(mode==='mixed'&&raw.delivery?.store!==(result.storeId||null))throw Error('Incorrect session delivery')
 return {model,delivery:result,read:raw.read,revision:raw.revision}
})

export async function sample(lab){
 const selection=await settings()
 const {market,mode}=selection
 const before=await catalogState('observe',lab,market)
 if(!before)return null
 const context=await requestContext()
 const start=performance.now()
 // The hero and buy panel ask independently for the same configuration within one render.
 const [hero,buy]=await Promise.all([loadPage(lab,market,mode),loadPage(lab,market,mode)])
 const elapsed=Math.round(performance.now()-start)
 const [after,trace]=await Promise.all([
  catalogState('observe',lab,market),
  fetch(fixtureOrigin()+'/migration/runs/'+context.traceId,{cache:'no-store',signal:AbortSignal.timeout(4000)}).then(response=>response.json())
 ])
 if(!after)throw Error('Cache exercise expired')
 const delta=after.reads-before.reads
 const outcome=mode==='mixed'?'Bypass':delta===0?'Hit':delta===1&&hero.read===after.reads?'Miss':'Concurrent'
 return {
  id:context.traceId,selection,market,mode,persona:context.persona,visitor:context.visitor.source,
  preferred:context.preferredStoreId,store:hero.delivery.storeId||null,source:hero.delivery.source||hero.delivery.reason,
  locationReads:trace.events.filter(event=>event.kind==='location:start').length,
  price:buy.model.price,revision:hero.revision,origin:after.revision,
  read:hero.read,total:after.reads,delta,outcome,elapsed,memoized:hero===buy
 }
}
