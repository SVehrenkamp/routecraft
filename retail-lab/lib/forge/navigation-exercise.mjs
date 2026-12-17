export const navigationDraftKey='routecraft.forge.navigation.v1'

export const starter=`'use client'
import { useRouter } from 'next/navigation'
import {
  Picker, writeStore, publishPrice, expireProduct
} from './store'

export default function Tools({ sku }) {
  const router = useRouter()

  async function changeStore(store) {
    await writeStore(store)
  }

  async function publish() {
    await publishPrice(sku)
    router.refresh()
  }

  return <Picker sku={sku}
    onStore={changeStore} onPublish={publish} />
}`

export const keyed=starter.replace('<Picker sku=', '<Picker key={sku} sku=')
export const refreshed=keyed.replace('await writeStore(store)','await writeStore(store)\n    router.refresh()')
export const solution=refreshed.replace('await publishPrice(sku)','await publishPrice(sku)\n    await expireProduct(sku)')

export const contract=`// Tools lives in the shared layout above [sku].
// sku comes from the active route segment.
// Compare belongs to the layout outside Picker.
// Picker owns the selected size.

// These client helpers call local Route Handlers.
// Await each write before doing dependent work.
declare function writeStore(store: string): Promise<void>
// Sets the run's HTTP-only store cookie.

declare function publishPrice(sku: string): Promise<void>
// Increases the origin price by $1.

declare function expireProduct(sku: string): Promise<void>
// The handler expires this run's product tag with
// revalidateTag(tag, { expire: 0 }).

// router.refresh() requests fresh route data.
// A render can reuse the public product document.
// Delivery is looked up again on every render.

// Try <Picker key={sku} sku={sku} ... />.
// Back can restore a server result independently
// of the picker's current React state.`

export const hints=[
 'Picker sits above the product route. Add key={sku} on Picker to give each product a fresh size selection. Compare should survive.',
 'In changeStore, call router.refresh() after awaiting writeStore(store). The public price is store-independent in this fixture.',
 'In publish, await expireProduct(sku) after publishing and before router.refresh(). Expiring the tag alone leaves the open page unchanged.'
]
export const objectives=['Reset size when SKU changes','Refresh delivery after a store switch','Expire the SKU tag before refreshing']

export function checks(plan){
 return [plan.keyed,plan.storeRefresh,plan.expire&&plan.priceRefresh]
}

export function guidance(plan){
 if(!plan.keyed)return 'Save Atlas to Compare, select M and open Alpine. Both values survive because the picker lives in the shared layout. Give only the picker a SKU key.'
 if(!plan.storeRefresh)return 'Switch stores. Writing the cookie through this Route Handler leaves the rendered delivery unchanged. Request a new render after the write.'
 if(!plan.expire)return 'Publish a price change. A new render can still reuse the previous catalog revision. Expire this product’s tag after publishing.'
 if(!plan.priceRefresh)return 'The entry expires on the server, but the shopper still sees the old price. Refresh the route after expiry.'
 return 'Try Back and Forward after switching stores. Compare the restored view with the cookie, then publish a price and inspect the next catalog read.'
}

// Index into the observed log rather than inferring outcomes from the draft.
export function journeyChecks(rows){
 const tests=[
  ['Save, pick a size and switch products', (row,prev)=>
   row.action==='Product link'&&prev?.size&&prev.saved&&row.saved===prev.saved&&
   row.change.layout==='Kept'&&row.change.picker==='New'&&!row.size],
  ['Change store and refresh delivery', (row,prev)=>
   prev?.action==='Store cookie'&&row.action==='Refresh'&&row.sku===prev.sku&&
   row.store===prev.cookie&&!row.change.staleStore&&row.change.locations>0&&row.change.picker==='Kept'],
  ['Observe Back or Forward', row=>['Back','Forward','History'].includes(row.action)],
  ['Publish, expire and read the new price', (row,prev,before)=>
   before?.action==='Publish'&&prev?.action==='Expire tag'&&row.action==='Refresh'&&
   row.sku===prev.sku&&row.sku===before.sku&&row.revision===before.origin&&
   !row.change.stalePrice&&row.change.reads>0]
 ]
 return tests.map(([label,match])=>({label,event:rows.findLast((row,i)=>match(row,rows[i-1],rows[i-2]))?.number}))
}
