'use client'
import PageQuery from './query'
import BuyPanel from '../../migration/ui/buy-panel'

export default function Entry({state}){
 return <PageQuery state={state}>{model=><BuyPanel sku={model.sku} sizes={model.sizes}/>}</PageQuery>
}
