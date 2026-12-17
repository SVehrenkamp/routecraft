import { prefetch } from '../_parts/prefetch'
import Entry from '../_parts/registry-query'

export default async function Page(){
 const {state}=await prefetch()
 return <Entry state={state}/>
}
