'use client'
import Registry from './registry'
import PageQuery from './query'
import { ProductProvider, ContextBuy } from './context'

export default function Entry({state}){
 return <PageQuery state={state}>{model=><ProductProvider model={model}>
  <Registry model={model} purchase={<ContextBuy/>}/>
 </ProductProvider>}</PageQuery>
}
