import { storeLabel } from '../../../lib/migration/location-plan.mjs'

export function Outcome({result}){
  return <div data-observe="delivery" data-status={result.status}>
    {result.status==='resolved'?'Delivery · '+storeLabel(result.storeId):
      result.status==='unresolved'?'Choose a delivery store':'Delivery unavailable · retry later'}
  </div>
}
export function Pending({hint}){
  return <div data-observe="pending" aria-busy="true">{hint?storeLabel(hint)+' · unverified':'Checking delivery…'}</div>
}
