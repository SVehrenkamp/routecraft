import 'server-only'
import { QueryClient, dehydrate } from '@tanstack/react-query'
import { load } from '../../../lib/load'

export async function prefetch(){
 const client=new QueryClient()
 const model=await client.fetchQuery({
  queryKey:['product','atlas'],queryFn:()=>load('atlas')
 })
 const state=dehydrate(client)
 client.clear()
 return {model,state}
}
