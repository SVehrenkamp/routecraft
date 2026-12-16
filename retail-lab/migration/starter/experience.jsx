import ProductView from './product-view'
import { FulfillmentResult } from '../../app/migration/ui/fulfillment'

export default async function Experience({model,fulfillment,...inputs}){
 // Mission 12: this broad wait holds up even independent product facts.
 // Move only the unresolved fulfillment work beneath Suspense.
 const result=await fulfillment
 return <><ProductView model={model} {...inputs}/><FulfillmentResult result={result}/></>
}
