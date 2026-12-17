import { fixture } from '../fixture.mjs'
import { markets,validLab } from './cache-policy.mjs'
import { validStore } from './policy.mjs'

// Each exercise gets two public product variants. Never retain the private part of a response.
export function cacheCatalog(sku='atlas'){
 const labs=new Map()
 return function catalog(action,{lab,market,store}){
  if(!validLab(lab)||!markets.includes(market))return null
  if(action==='start'&&!labs.has(lab)){
   if(labs.size>=64)labs.delete(labs.keys().next().value)
   labs.set(lab,Object.fromEntries(markets.map(key=>[key,{revision:1,reads:0}])))
  }
  const state=labs.get(lab)?.[market]
  if(!state)return null
  if(action==='publish')state.revision++
  if(['start','observe','publish'].includes(action))return {...state}
  if(!['public','mixed'].includes(action))return null
  const page=fixture(sku).data
  page.product.price+=(market==='south'?5:0)+state.revision-1
  page.revision=state.revision
  page.market=market
  page.read=++state.reads
  if(action==='mixed')page.delivery={store:validStore(store)}
  return page
 }
}
