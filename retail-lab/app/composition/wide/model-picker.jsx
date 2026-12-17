'use client'
import BuyPanel from '../../migration/ui/buy-panel'

// Deliberately oversupply the client with the normalized, synthetic model.
export default function ModelPicker({model}){
 return <BuyPanel sku={model.sku} sizes={model.sizes}/>
}
