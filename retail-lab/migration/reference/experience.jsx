import { Suspense } from 'react'
import ProductView from './product-view'
import { PendingFulfillment,FulfillmentResult } from '../../app/migration/ui/fulfillment'

async function Delivery({result}){return <FulfillmentResult result={await result}/>}
export default function Experience({model,fulfillment}){
 return <><ProductView model={model}/><Suspense fallback={<PendingFulfillment/>}><Delivery result={fulfillment}/></Suspense></>
}
