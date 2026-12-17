'use client'
import Registry from './registry'
import { ProductProvider, ContextBuy } from './context'

export default function Entry({model}){
 return <ProductProvider model={model}>
  <Registry model={model} purchase={<ContextBuy/>}/>
 </ProductProvider>
}
