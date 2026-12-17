import { delays,catalogDelay } from '../performance/settings.mjs'
import { DELIVERY_BUDGET_MS } from '../migration/policy.mjs'

export const limit=6000
export const storageKey='routecraft.forge.waterfall.v1'
export const profiles={...delays,timeout:DELIVERY_BUDGET_MS}

const imports=`import { Suspense } from 'react'
import {
  getPage, resolveLocation, Product,
  Delivery, DeliverySkeleton
} from './store'

export default async function Page() {`

export const starter=`${imports}
  const store = await resolveLocation()
  const page = await getPage()

  return (
    <>
      <Product model={page} />
      <Delivery store={store} />
    </>
  )
}`

export const example=`${imports}
  const store = resolveLocation()
  const page = await getPage()

  return (
    <>
      <Product model={page} />
      <Suspense fallback={<DeliverySkeleton />}>
        <Delivery store={store} />
      </Suspense>
    </>
  )
}`

export const contract=`// Fixture API · read only
// getPage does not need a store.
type Model = { name: string; price: number }
type Store = { id: string } | null

export declare function getPage(): Promise<Model>
export declare function resolveLocation(): Promise<Store>

export declare function Product(
  props: { model: Model }
): React.ReactElement

// Delivery awaits its own store prop.
// A timeout resolves to null.
export async function Delivery({
  store
}: { store: Store | Promise<Store> }) {
  const result = await store
  return result
    ? <p>Same-day delivery · {result.id}</p>
    : <p>Delivery unavailable</p>
}

export function DeliverySkeleton() {
  return <p>Checking delivery…</p>
}`

export const hints=[
 'Look at the first await. getPage() needs no store, so start both reads before waiting for either one.',
 'Try const store = resolveLocation() without await. Delivery accepts that promise. Keep await on the page model. Without a boundary, Delivery can still hold the whole render.',
 'Wrap only <Delivery store={store} /> in <Suspense fallback={<DeliverySkeleton />}> … </Suspense>. Keep Product outside. Compare the timeline at 140 ms.'
]

// Replay the validated read and wait operations using a virtual server clock.
export function simulate(plan,profile){
 const start={},end={}
 let clock=0
 const duration={store:profiles[profile],page:catalogDelay.cold}
 for(const op of plan.ops){
  if(op.read){
   start[op.read]=clock
   end[op.read]=clock+duration[op.read]
  }else clock=Math.max(clock,...op.wait.map(key=>end[key]))
 }
 const isolated=plan.boundary==='delivery'
 const product=isolated?clock:Math.max(clock,end.store)
 const delivery=Math.max(product,end.store)
 return {start,end,product,delivery,baseline:duration.store+duration.page,timeout:profile==='timeout',
  checks:[start.store===0&&start.page===0,!plan.waitsForStore,isolated]}
}

export function frameAt(run,at){
 if(at<run.product)return 'waiting'
 if(at<run.delivery)return 'pending'
 return run.timeout?'unavailable':'resolved'
}
