import { useState } from 'react'
import { QueryClient, QueryClientProvider, HydrationBoundary, useQuery } from '@tanstack/react-query'

async function refreshProduct(){
 const response=await fetch('/boundary/snapshot',{cache:'no-store'})
 if(!response.ok)throw Error('Product refresh failed')
 return response.json()
}

function Observer({children}){
 const {data,fetchStatus,isFetchedAfterMount,isError}=useQuery({
  queryKey:['product','atlas'],queryFn:refreshProduct,
  staleTime:0,retry:false,refetchOnMount:'always',refetchOnWindowFocus:false
 })
 const status=isError?'error':isFetchedAfterMount&&fetchStatus==='idle'?'done':'pending'
 return <div data-query={status}>{children(data)}</div>
}

export default function PageQuery({state,children}){
 const [client]=useState(()=>new QueryClient())
 return <QueryClientProvider client={client}>
  <HydrationBoundary state={state}>
   <Observer>{children}</Observer>
  </HydrationBoundary>
 </QueryClientProvider>
}
