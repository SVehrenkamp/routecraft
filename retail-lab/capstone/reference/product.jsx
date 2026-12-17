import { cache, Suspense } from 'react'
import { notFound } from 'next/navigation'
import { pageAPI, locate, project } from '../services'
import { Delivery, Perk, PendingFulfillment, SizePicker, Unavailable } from '../components'

const catalog = cache(async (sku, release, run) => {
  const raw = await pageAPI(sku, release, run)
  if (!raw) return null
  try { return project(raw, sku) }
  catch { return {invalid:true} }
})

export async function metadata({sku, release, run}) {
  const item = await catalog(sku, release, run)
  if (!item || item.invalid) return {robots:{index:false}}
  return {title:item.title, alternates:{canonical:item.canonical}}
}

export default async function Storefront({sku, release, run, scenario, cart}) {
  const result = locate(run, scenario)
  const item = await catalog(sku, release, run)
  if (!item) notFound()
  if (item.invalid) return <Unavailable/>
  function render(block) {
    switch (block.kind) {
      case 'hero': return <h1 data-product-heading={sku}>{item.name}</h1>
      case 'copy': return <p>{block.body}</p>
      case 'buy': return <>
        <strong>{item.currency} {item.price}</strong>
        <SizePicker key={sku} sku={sku} sizes={item.sizes}/>
        {cart}
      </>
      case 'delivery': return <Suspense fallback={<PendingFulfillment/>}><Delivery result={result}/></Suspense>
      case 'local-offer': return <Suspense fallback={<p>Checking local offers…</p>}><Perk result={result}/></Suspense>
      default: throw Error('Unsupported block')
    }
  }
  return item.blocks.map(block => <div key={block.id} data-block={block.id}>{render(block)}</div>)
}
