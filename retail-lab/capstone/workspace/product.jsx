import { pageAPI, locate } from '../services'
import { Delivery, SizePicker } from '../components'

// The pilot compiles, but the title drifts and this read repeats the page request.
export async function metadata({sku, release, run}) {
  const raw = await pageAPI(sku, release, run)
  return {title: raw?.product.name || 'Catalog'}
}

export default async function Storefront({sku, release, run, scenario, cart}) {
  const [raw, location] = await Promise.all([pageAPI(sku, release, run), locate(run, scenario)])
  if (!raw) return <p>Product missing</p>
  const item = raw.product
  return <>
    <h1 data-product-heading={sku}>{item.name}</h1>
    <strong>{item.currency} {item.price}</strong>
    <SizePicker sku={sku} sizes={item.sizes} document={raw}/>
    {cart}
    <Delivery result={location}/>
  </>
}
