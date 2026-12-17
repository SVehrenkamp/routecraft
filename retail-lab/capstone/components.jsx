import { PendingFulfillment, FulfillmentResult } from '../app/migration/ui/fulfillment'
export { PendingFulfillment }
export { default as SizePicker } from '../app/migration/ui/buy-panel'

export async function Delivery({result}) {
  return <FulfillmentResult result={await result}/>
}
export async function Perk({result}) {
  const location = await result
  return <p>{location.status === 'resolved' ? 'Free collection at ' + location.storeId : 'Local offers pending'}</p>
}
export function Unavailable() {
  return <section data-catalog-error role="alert"><h1>Purchase temporarily unavailable</h1>
    <p>We could not verify this page. Try again after the catalog recovers.</p></section>
}
