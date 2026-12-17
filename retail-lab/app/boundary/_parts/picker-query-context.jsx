'use client'
import PageQuery from './query'
import { ProductProvider, ContextBuy } from './context'

export default function Entry({state}){
 return <PageQuery state={state}>{model=><ProductProvider model={model}>
  <ContextBuy/>
 </ProductProvider>}</PageQuery>
}
