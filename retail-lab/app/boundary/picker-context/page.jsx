import { load } from '../../../lib/load'
import { ProductProvider, ContextBuy } from '../_parts/context'
import Registry from '../_parts/registry'

export default async function Page(){
 const model=await load('atlas')
 return <Registry model={model} purchase={<ProductProvider model={model}>
  <ContextBuy/>
 </ProductProvider>}/>
}
