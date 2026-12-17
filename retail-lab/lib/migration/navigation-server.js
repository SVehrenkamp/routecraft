import 'server-only'
import { cookies } from 'next/headers'
import { fixtureOrigin,service,resolveDelivery } from './operations.mjs'
import { normalize,readPageDocument } from '../page-contract.mjs'
import { navTag,storeCookie,stores } from './navigation.mjs'

export async function navigationState(run,sku,action='observe'){
 const response=await service('navigation',{run,sku,action})
 if(response.status===404)return null
 if(!response.ok)throw Error('Navigation fixture unavailable')
 return response.json()
}

export async function selectedStore(){
 const value=(await cookies()).get(storeCookie)?.value
 return stores.includes(value)?value:stores[0]
}

export async function renderProduct(lab,sku){
 const store=await selectedStore()
 const before=await navigationState(lab,sku,'render')
 if(!before)return null
 const url=fixtureOrigin()+'/migration/navigation/page?'+new URLSearchParams({lab,sku})
 const [response,delivery]=await Promise.all([
  fetch(url,{cache:'force-cache',next:{tags:[navTag(lab,sku)],revalidate:300},signal:AbortSignal.timeout(4000)}),
  resolveDelivery({traceId:lab,preferredStoreId:store},'fast')
 ])
 if(!response.ok)return null
 const document=await readPageDocument(response)
 const {name,price,sizes}=normalize(document,sku)
 const after=await navigationState(lab,sku)
 if(!after)return null
 const delta=after.reads-before.reads
 const cache=delta===0?'Hit':delta===1&&document.read===after.reads?'Miss':'Concurrent'
 return {sku,name,price,sizes,render:before.renders,cache,revision:document.revision,
  read:document.read,store:delivery.storeId||null}
}
