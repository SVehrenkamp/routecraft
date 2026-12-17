import { prefetch } from '../_parts/prefetch'
import Entry from '../_parts/picker-query-context'
import Registry from '../_parts/registry'

export default async function Page(){
 const {model,state}=await prefetch()
 return <Registry model={model} purchase={<Entry state={state}/>}/>
}
