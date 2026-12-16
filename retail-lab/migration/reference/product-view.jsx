import 'server-only'
import BuyPanel from '../../app/migration/ui/buy-panel'

export default function ProductView({model}){
 return <div data-product-view="server-registry">{model.blocks.map(block=>{
  switch(block.kind){
   case 'hero':return <h1 key={block.id} data-product-heading={model.sku}>{model.name}</h1>
   case 'copy':return <p key={block.id}>{block.body}</p>
   case 'buy':return <section key={block.id}><strong>{model.currency} {model.price}</strong><BuyPanel key={model.sku} sku={model.sku} sizes={model.sizes}/></section>
   default:throw Error('Unsupported normalized block')
  }
 })}</div>
}
