import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { beginRequest } from '../../../lib/performance/load.mjs'
import Product from '../../../lib/performance/product'
import { FulfillmentResult,PendingFulfillment } from '../../migration/ui/fulfillment'

async function Delivery({result}){return <FulfillmentResult result={await result}/>}

export default async function AppBenchmark({searchParams}){
 const work=await beginRequest(await searchParams,(await cookies()).getAll())
 const model=await work.product()
 return <>
  <Product model={model}/>
  <Suspense fallback={<PendingFulfillment/>}><Delivery result={work.delivery}/></Suspense>
 </>
}
