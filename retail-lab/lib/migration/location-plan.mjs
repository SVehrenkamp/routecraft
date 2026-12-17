import { COOKIE, STORES, DELIVERY_BUDGET_MS, deliveryFor } from './policy.mjs'
import { createSnapshot } from '../../migration/reference/context.mjs'
import { delays, catalogDelay } from '../performance/settings.mjs'

export const strategies = {
  serial:'Resolve first', join:'Parallel join', stream:'Stream delivery',
  hint:'Hint + verify', browser:'After hydration'
}
const stores = Object.fromEntries(STORES.map(id => [id, id[6].toUpperCase()+id.slice(7)]))
export const controls = {
  contract:['Page API', {independent:'Independent of location', coupled:'Requires location'}],
  scenario:['Resolver', {fast:'40 ms', medium:'400 ms', slow:'1,000 ms', timeout:'Timeout', unavailable:'503 outage'}],
  catalog:['Public catalog', {cold:'Cold', warm:'Warm'}],
  persona:['Shopper', {anonymous:'Anonymous', 'member-a':'Member A · North profile', 'member-b':'Member B · South profile'}],
  preferred:['Preferred store', {none:'No cookie', ...stores}],
  sdd:['Session SDD', {none:'No cookie', ...stores, invalid:'Invalid hint'}],
  visitor:['Visitor ID', {existing:'Existing cookie',missing:'Missing',rotate:'Rotated this visit'}]
}
export const defaults = {strategy:'stream',contract:'independent',scenario:'slow',catalog:'cold',
  persona:'anonymous',preferred:'store-north',sdd:'store-west',visitor:'existing'}
export function validOptions(o){
  return o && typeof o==='object' && !Array.isArray(o) && Object.keys(o).length===Object.keys(defaults).length &&
    Object.keys(defaults).every(key=>typeof o[key]==='string' && Object.hasOwn(key==='strategy'?strategies:controls[key][1],o[key]))
}
export const storeLabel=id=>stores[id]||'None'
export const effective=o=>o.contract==='coupled'?'serial':o.strategy
export const cacheable=o=>o.contract==='independent'
export const ms=n=>n==null?'—':n.toLocaleString('en-US')+' ms'

// The same fixture rules drive both the prediction and the isolated preview cookies.
export function hints(o){
  return {account:o.persona==='anonymous'?null:o.persona, preferred:o.preferred==='none'?null:o.preferred,
    sdd:o.sdd==='none'?null:o.sdd, visitor:o.visitor==='missing'?null:'lab-'+o.visitor}
}
export function snapshot(values,makeId){
  return createSnapshot(Object.entries(values).map(([key,value])=>({name:COOKIE[key],value})),makeId)
}
export function identity(o) {
  const {preferredStoreId, sddStoreId, visitor, persona}=snapshot(hints(o),()=> 'lab-request')
  return {persona, preferredStoreId, sddStoreId, source:visitor.source,
    preference:o.preferred!=='none'?'cookie':preferredStoreId?'profile':'absent'}
}

export const HYDRATION_MS=300
export function model(o){
  if(!validOptions(o))throw Error('Unsupported location settings')
  const policy=effective(o), who=identity(o)
  const browser=policy==='browser', joined=policy==='join', serial=policy==='serial'
  const timeout=o.scenario==='timeout', failed=timeout||o.scenario==='unavailable'
  const rejected=failed&&!cacheable(o)
  const warm=cacheable(o)&&o.catalog==='warm'
  const latency=timeout?DELIVERY_BUDGET_MS:failed?80:delays[o.scenario]
  const catalog=warm?catalogDelay.warm:catalogDelay.cold
  const result=failed?{status:'unavailable'}:deliveryFor(who)
  const hint=policy==='hint'&&who.sddStoreId
  const nodes={}
  function add(id,name,parents,duration,scope,description){
    const start=Math.max(0,...parents.map(p=>nodes[p].end))
    nodes[id]={id,name,parents,start,end:start+duration,duration,scope,description}
  }
  add('session','Request context',[],0,'Private',
    'Read both store hints once. '+(who.source==='account'?'The demo account owns attribution even if the visitor cookie changes.':who.source==='request'?'Create one request-only ID. A missing cookie cannot establish membership.':'A visitor cookie supplies attribution only.')+' Cookie parsing and account lookup cost are excluded.')
  function resolver(){
    add('location','Store resolver',[browser?'hydrate':'session'],latency,'Private',
      (browser?'A browser effect starts a second request after hydration. ':'Resolve once per visit. ')+
      (failed?(timeout?'The 1,500 ms budget expired.':'The service returned 503 after 80 ms.'):'The fixture prefers a valid session SDD hint, then a preferred cookie, then the account preference.')+
      ' Store selection alone cannot authorize an order.')
  }
  if(!browser)resolver()
  add('page',rejected?'API blocked':'Page API',[serial?'location':'session'],rejected?0:catalog,
    cacheable(o)?warm?'Public hit':'Public miss':'Bypass',
    cacheable(o)?'Public Atlas facts and the configuration can be reused within the same catalog and market. Delivery, attribution and membership stay outside this cache. '+(warm?'A primed fixture hit takes 5 ms.':'A cold origin read takes 140 ms.'):
    'The single API needs a completed decision. This exercise bypasses shared storage for the store-dependent response.'+(rejected?' No product facts can be released during this outage.':' A completed “no store” decision is allowed.'))
  add('html',rejected?'Error view':'Product HTML',joined?['page','location']:['page'],0,'Response',
    rejected?'The contract blocks product facts. Show a recoverable error and suppress purchase. A resolver failure is not a product 404.':
    joined?'Parallel requests overlap, but joining both before rendering keeps ready product facts behind the slower dependency.':
    serial?'The page read starts after resolution. Product markup and public metadata depend on that read.':
    'The server can emit title, public price and product HTML from the page response. Only the delivery region needs the private result. The final document stays request-specific.')
  if(browser){
    add('hydrate','Hydration',['html'],HYDRATION_MS,'Browser','The model assumes 300 ms from product HTML to the client effect. The live run uses actual hydration. Without JavaScript this delivery request never starts.')
    resolver()
  }
  if(hint)add('hint',storeLabel(hint)+' hint',['html'],0,'Unverified','A valid session hint can label the fallback immediately. It cannot promise inventory or delivery. Replace the hint on success or remove it on failure.')
  const outcome=rejected?'Unavailable':failed?'Delivery failed':result.storeId?storeLabel(result.storeId)+' delivery':'Choose a store'
  add('delivery',outcome,['html','location'],0,'Private',
    rejected?'The contract requires location before purchase can be offered.':
    failed?'Keep product facts visible and invite a retry. An upstream outage says nothing about inventory.':
    result.storeId?'The resolver selected '+storeLabel(result.storeId)+' from the '+result.source+'. Recheck eligibility, price and inventory at commit.':
    'No valid store hint or profile preference was found. Ask the shopper to choose a store without inventing availability.')
  const product=rejected?null:nodes.html.end, end=nodes.delivery.end
  const wait=rejected?null:product-catalog
  const message=rejected?'No product can render. The page API requires a location decision and the resolver failed.':
    !cacheable(o)?'Location gates the page API. Every strategy must resolve first under this contract.':
    serial?'The page could start immediately. Resolving first puts the full lookup on the product path.':
    joined?wait?'Both calls start together. The join holds ready product facts for '+ms(wait)+'.':'The resolver finishes before the catalog. Joining adds no wait for this visit.':
    browser?'Product HTML arrives first. Delivery starts after hydration and requires JavaScript.':
    policy==='hint'?hint&&end>product?'Show '+storeLabel(hint)+' provisionally while verification runs. Keep purchase terms unconfirmed.':!hint?'No valid session hint. Stream a neutral fallback.':'Verification is ready before the hint can help.':
    end>product?'Delivery can settle '+ms(end-product)+' after product HTML. The resolver still does the same work.':'Delivery is ready with the product. Streaming removes no wait on this visit.'
  return {nodes,product,end,wait,who,message,policy,rejected,warm,result,originReads:rejected||warm?0:1}
}
