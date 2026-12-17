import { useContext, createContext, useState } from 'react'
import { QueryClient, QueryClientProvider, dehydrate, useQuery, HydrationBoundary } from '@tanstack/react-query'
import Head from 'next/head'
import Link from 'next/link'
import { pageRequest } from '../../lib/page-contract.mjs'
import { FulfillmentResult } from '../../app/migration/ui/fulfillment'
import { waitForMetadata } from '../../lib/migration/seo.mjs'
import MissingReady from '../../app/missing-ready'

const ProductContext = createContext(null)
const query = sku => ({
  queryKey:['page',sku],
  queryFn:()=>pageRequest(sku,typeof window === 'undefined'?'pages-server':'pages-browser'),
  staleTime:15000, retry:false
})
function Purchase(){
  const {product:p,size,setSize}=useContext(ProductContext)
  return <section><strong>{p.currency} {p.price}</strong>
    <div><label>Size <select value={size} onChange={e=>setSize(e.target.value)}>
      <option value="">Choose</option>
      {p.sizes.map(s=><option key={s}>{s}</option>)}
    </select></label>
    <p aria-live="polite">{size ? 'Selection · '+p.sku+' / '+size : 'Select an available size.'}</p></div>
  </section>
}
function LegacyRenderer({sku,timeline}){
  const {data}=useQuery(query(sku))
  const [size,setSize]=useState('')
  if(!data)return <p>Product unavailable. <a href="/">Fixtures</a><MissingReady/></p>
  return <ProductContext.Provider value={{...data,size,setSize}}>
    <Head><title>{data.seo.title}</title>
      <link rel="canonical" href={'http://127.0.0.1:3000'+data.seo.canonical}/>
    </Head>
    <small>Pages · getInitialProps · React Query · ProductContext</small>
    {data.blocks.map(b=>b.kind==='hero'?<h1 key={b.id} data-product-heading={timeline?sku:undefined}>{data.product.name}</h1>:
      b.kind==='copy'?<p key={b.id}>{b.body}</p>:b.kind==='buy'?<Purchase key={b.id}/>:null)}
    <nav><Link prefetch={false} href={sku==='atlas'?'/legacy/alpine':'/legacy/atlas'}>Switch product</Link>
      <a href={'/p/'+sku}>Compare App Router</a><a href="/">All fixtures</a></nav>
  </ProductContext.Provider>
}
export default function Legacy({sku,state,delivery,blocked}){
  const [client]=useState(()=>new QueryClient())
  if(blocked)return <p>Location is required before the page service can return product facts.</p>
  return <QueryClientProvider client={client}>
    <HydrationBoundary state={state}><LegacyRenderer key={sku} sku={sku} timeline={!!delivery}/></HydrationBoundary>
    {delivery && <FulfillmentResult result={delivery}/>}
  </QueryClientProvider>
}
Legacy.getInitialProps=async ({query:params,req,res})=>{
  const {sku}=params
  const client=new QueryClient()
  // Only the timeline's direct document requests opt into the location fixture.
  if(typeof window==='undefined' && req && sku==='atlas' && params.timeline==='1'){
    const { loadComparison }=await import('../../lib/migration/pages-comparison.mjs')
    res.setHeader('Cache-Control','private, no-store')
    const {data,delivery}=await loadComparison(client,query(sku),params,req.cookies)
    if(!data){res.statusCode=503;return {blocked:true}}
    const state=dehydrate(client)
    client.clear()
    return {sku,state,delivery}
  }
  const data=await client.fetchQuery(query(sku))
  if(req && sku==='atlas' && params.seo==='slow')await waitForMetadata()
  if(!data && res) res.statusCode=404
  const state=dehydrate(client)
  client.clear()
  return {sku,state}
}

