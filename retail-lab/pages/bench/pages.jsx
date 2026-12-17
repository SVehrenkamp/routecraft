import { createContext,useContext,useState } from 'react'
import { QueryClient,QueryClientProvider,HydrationBoundary,dehydrate,useQuery,skipToken } from '@tanstack/react-query'
import Product from '../../lib/performance/product'
import { FulfillmentResult } from '../../app/migration/ui/fulfillment'

const ProductContext=createContext(null)
const options={queryKey:['atlas'],staleTime:Infinity,retry:false}
function PageBlocks(){return <Product model={useContext(ProductContext)}/>}
function Observer(){
 const {data}=useQuery({...options,queryFn:skipToken})
 return <ProductContext.Provider value={data}><PageBlocks/></ProductContext.Provider>
}

export default function PagesBenchmark({state,delivery}){
 const [client]=useState(()=>new QueryClient())
 return <QueryClientProvider client={client}>
  <HydrationBoundary state={state}><Observer/></HydrationBoundary>
  <FulfillmentResult result={delivery}/>
 </QueryClientProvider>
}

// Document-only experiment. Trim the response before dehydration and avoid mount refetches.
PagesBenchmark.getInitialProps=async({req,res,query})=>{
 const {beginRequest}=await import('../../lib/performance/load.mjs')
 res.setHeader('Cache-Control','private, no-store')
 const entries=Object.entries(req.cookies).map(([name,value])=>({name,value}))
 const work=await beginRequest(query,entries)
 const client=new QueryClient()
 const [,delivery]=await Promise.all([client.fetchQuery({...options,queryFn:work.product}),work.delivery])
 const state=dehydrate(client)
 client.clear()
 return {state,delivery}
}
