'use client'
import { createContext,useContext,useState } from 'react'
import { QueryClient,QueryClientProvider,HydrationBoundary,dehydrate,useQuery } from '@tanstack/react-query'

const ProductContext=createContext(null)
function Purchase(){
 const {model,size,setSize}=useContext(ProductContext)
 return <section className="buy-panel"><strong>{model.currency} {model.price}</strong>
  <label>Size<select value={size} onChange={event=>setSize(event.target.value)}><option value="">Choose a size</option>{model.sizes.map(value=><option key={value}>{value}</option>)}</select></label>
  <p role="status">{size?'Selection · '+model.sku+' / '+size:'Select an available size.'}</p>
 </section>
}
function Observer({model,run,scenario,contract}){
 const {data}=useQuery({queryKey:['migration-page',model.sku],initialData:model,staleTime:0,retry:false,
  queryFn:async()=>{
   const response=await fetch('/api/migration/snapshot?'+new URLSearchParams({sku:model.sku,run,scenario,contract}))
   if(!response.ok)throw Error('Snapshot unavailable')
   return response.json()
  }})
 const [size,setSize]=useState('')
 return <ProductContext.Provider value={{model:data,size,setSize}}><div data-product-view="query-context">
  {data.blocks.map(block=>block.kind==='hero'?<h1 key={block.id} data-product-heading={data.sku}>{data.name}</h1>:block.kind==='copy'?<p key={block.id}>{block.body}</p>:block.kind==='buy'?<Purchase key={block.id}/>:null)}
 </div></ProductContext.Provider>
}
// Mission 11: replace this client entry, query hydration/observer and shared
// product context with a server block registry and a narrow keyed BuyPanel.
export default function ProductView(props){
 const [client]=useState(()=>{const client=new QueryClient();client.setQueryData(['migration-page',props.model.sku],props.model);return client})
 return <QueryClientProvider client={client}><HydrationBoundary state={dehydrate(client)}><Observer {...props}/></HydrationBoundary></QueryClientProvider>
}
