import { load } from '../../../lib/load'
import Entry from '../_parts/registry-context'

export default async function Page(){
 const model=await load('atlas')
 return <Entry model={model}/>
}
