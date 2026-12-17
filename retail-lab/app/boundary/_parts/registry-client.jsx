'use client'
import Registry from './registry'
import BuyPanel from '../../migration/ui/buy-panel'

export default function Entry({model}){
 return <Registry model={model} purchase={<BuyPanel sku={model.sku} sizes={model.sizes}/>}/>
}
