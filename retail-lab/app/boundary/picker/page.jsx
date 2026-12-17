import { load } from '../../../lib/load'
import BuyPanel from '../../migration/ui/buy-panel'
import Registry from '../_parts/registry'

export default async function Page(){
 const model=await load('atlas')
 return <Registry model={model} purchase={<BuyPanel sku={model.sku} sizes={model.sizes}/>}/>
}
