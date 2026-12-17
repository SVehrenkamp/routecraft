import { cacheCatalog } from './cache-fixture.mjs'
import { validLab } from './cache-policy.mjs'
import { products } from './navigation.mjs'

// One isolated revision history per SKU. Telemetry reads never count as page loads.
export function navigationFixture(){
 const catalogs=Object.fromEntries(products.map(sku=>[sku,cacheCatalog(sku)]))
 const runs=new Map()
 return function inspect({run,action,sku}){
  if(!validLab(run)||(action!=='location'&&!products.includes(sku)))return null
  const scope={lab:run,market:'north'}
  if(action==='start'&&!runs.has(run)){
   if(runs.size>=64)runs.delete(runs.keys().next().value)
   runs.set(run,{renders:0,locations:0})
   for(const catalog of Object.values(catalogs))catalog('start',scope)
  }
  const state=runs.get(run)
  if(!state)return null
  if(action==='location'){state.locations++;return true}
  const catalog=catalogs[sku]
  if(action==='public')return catalog('public',scope)
  if(!['start','observe','publish','render'].includes(action))return null
  if(action==='render')state.renders++
  const product=catalog(action==='publish'?'publish':'observe',scope)
  const total=products.reduce((n,key)=>n+catalogs[key]('observe',scope).reads,0)
  return {...state,...product,total}
 }
}
