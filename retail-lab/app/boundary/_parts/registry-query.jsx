'use client'
import Registry from './registry'
import PageQuery from './query'
import BuyPanel from '../../migration/ui/buy-panel'

export default function Entry({state}){
 return <PageQuery state={state}>{model=><Registry model={model} purchase={<BuyPanel sku={model.sku} sizes={model.sizes}/>}/>}</PageQuery>
}
