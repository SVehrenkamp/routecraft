import { createSnapshot } from '../../migration/reference/context.mjs'
import { COOKIE,deliveryFor } from '../migration/policy.mjs'

export const cacheDraftKey='routecraft.forge.cache.v1'
export const starter=`import { cookies } from 'next/headers'
import {
  identify, resolveStore, shared,
  readPage, Product
} from './store'

export default async function ProductPage({ sku, market }) {
  const visitor = identify(await cookies())
  const store = await resolveStore(visitor)
  const key = [sku]

  const data = await shared(key, async () => ({
    product: await readPage(sku, market),
    visitor,
    store
  }))

  return (
    <Product visitor={visitor} store={store}
      {...data} />
  )
}`

export const contract=`// Exercise helpers · server only
// shared is a teaching adapter, not a Next.js API.
// An array keys the shared value across requests.
// null bypasses storage. A hit skips the callback.
export declare function shared<T>(
  key: unknown[] | null,
  read: () => Promise<T>
): Promise<T>

// One public page document per SKU and market.
// No cookies or shopper-specific prices.
export declare function readPage(
  sku: string, market: string
): Promise<PublicPage>

// Private request work. Read once per request.
// Visitor includes preferred and SDD hints.
export declare function identify(
  jar: CookieStore
): Visitor

export declare function resolveStore(
  visitor: Visitor
): Promise<{ id: string | null }>

// Product is a Server Component.
// Later JSX props override earlier props.
export declare function Product(props: {
  product: PublicPage
  visitor: Visitor
  store: { id: string | null }
}): React.ReactElement`

const publicOnly=starter.replace(',\n    visitor,\n    store','')
export const solution=publicOnly.replace('[sku]','[sku, market]')
export const examples=[
 ['Mixed response',starter],
 ['Visitor key',starter.replace('[sku]','[sku, market, visitor.id]')],
 ['Bypass',starter.replace('[sku]','null')],
 ['Public only',publicOnly]
]
export const hints=[
 'The spread comes last. If data contains visitor or store, it wins over the current request. Remove both fields from the shared callback.',
 'Compare North and South, then Atlas and Alpine. The public API varies by both SKU and market. Include each once in the key.',
 'Use [sku, market]. A visitor ID in the key can change, and a member’s delivery store can change while their ID stays the same. Keep both outside shared storage.'
]
export const objectives=['Protect visitor and store','Separate SKU and market','Reuse public reads']

// These synthetic inputs mirror the existing inspector policy. No browser cookie is read here.
const guest={preferred:'store-north',sdd:'store-west',visitor:'lab-guest'}
const member={account:'member-b',sdd:'store-east',visitor:'lab-guest'}
const requests=[
 ['Guest · West',guest],
 ['Member · East',member],
 ['SDD expired',{account:'member-b'}],
 ['ID rotated',{...guest,visitor:'lab-rotated'}],
 ['No cookies',{}],
 ['South market',guest,'south'],
 ['Alpine Parka',guest,'north','alpine'],
 ['South member',member,'south']
]

function request([label,values,market='north',sku='atlas'],products,index){
 const entries=Object.entries(values).map(([name,value])=>({name:COOKIE[name],value}))
 const visitor=createSnapshot(entries,()=> 'lab-request-'+(index+1))
 const store={id:deliveryFor(visitor).storeId}
 return {label,sku,market,visitor,store,product:products[sku][market]}
}

const token=value=>value?.replace(/^lab-|^store-/,'')||'none'
function projection({visitor,store,product}){
 return {
  Product:product.name+' · $'+product.price,
  Visitor:token(visitor.visitor.id)+' · '+visitor.visitor.source,
  Preferred:token(visitor.preferredStoreId),
  'Delivery store':token(store.id)
 }
}

export function replay(plan,products,memberFirst=false){
 const cache=new Map()
 const order=memberFirst?[requests[1],requests[0],...requests.slice(2)]:requests
 const rows=order.map((input,index)=>{
  const facts=request(input,products,index)
  const {visitor,store,product,market,sku,label}=facts
  const parts={sku,market,visitor,store,'visitor.id':visitor.visitor.id,'store.id':store.id}
  const key=plan.key&&JSON.stringify(plan.key.map(part=>parts[part]))
  const hit=key!==null&&cache.has(key)
  const saved=hit?cache.get(key):{
   owner:index+1,data:Object.fromEntries(plan.fields.map(name=>[name,facts[name]]))
  }
  if(!hit&&key!==null)cache.set(key,saved)
  const returned={...saved.data}
  for(const field of plan.fresh)returned[field]=facts[field]
  const expected=projection(facts),actual=projection(returned)
  const differences=Object.keys(expected).filter(field=>actual[field]!==expected[field])
  const keyLabel=plan.key?.map(part=>part==='visitor'?'visitor object':part==='store'?'store object':parts[part]??'none').join(' / ')
  return {label,market,sku,expected,actual,differences,owner:saved.owner,entries:cache.size,
   key:key===null?'Bypass':keyLabel||'Empty key',outcome:key===null?'Bypass':hit?'Hit':'Miss',
   catalogIssue:returned.product!==product,privateIssue:differences.some(k=>k!=='Product')}
 })
 const privateParts=plan.key===null?[]:[
  ...plan.key.filter(k=>!['sku','market'].includes(k)).map(k=>'key · '+k),
  ...plan.fields.filter(k=>k!=='product').map(k=>'value · '+k)
 ]
 const reads=rows.filter(row=>row.outcome!=='Hit').length
 const variants=new Set(rows.map(row=>row.sku+'/'+row.market)).size
 const checks=[
  privateParts.length===0,
  !!plan.key?.includes('sku')&&plan.key.includes('market')&&!rows.some(row=>row.catalogIssue),
  reads===variants&&rows[1].outcome==='Hit'&&!rows.some(row=>row.catalogIssue)
 ]
 return {rows,privateParts,checks,reads,variants,wrong:rows.filter(row=>row.differences.length).length}
}

export function explainCache(run,plan){
 if(plan.key===null)return 'Bypass prevents cross-request reuse. It also sends every public request back to the catalog. Try a public-only value with a variant key.'
 if(run.privateParts.length){
  if(plan.key.some(k=>k.startsWith('visitor')||k.startsWith('store')))return 'A private key keeps shopper data in shared storage. Compare the same member after the SDD cookie expires. Identity and delivery have different lifetimes.'
  if(!run.rows.some(row=>row.privateIssue))return 'Fresh props can hide the leak on screen. The shared entry still retains private data. Remove it from the callback.'
  return 'A cache hit spreads an earlier request over the current shopper’s props. Keep the private fields out of the shared callback.'
 }
 if(!run.checks[1])return 'The value is public, but different catalog variants collide. Inspect South market and Alpine Parka to find the missing key dimensions.'
 return 'Only product data is shared. Each request resolves its own visitor and delivery store, even on a catalog hit.'
}
