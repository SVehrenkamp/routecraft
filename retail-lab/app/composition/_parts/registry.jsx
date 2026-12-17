import { Fragment } from 'react'
import BuyPanel from '../../migration/ui/buy-panel'

function renderBlock(block,model,slots,picker){
 switch(block.kind){
  case 'hero':return <header data-part={block.id}>
   <small>NORTHSTAR / ALPINE</small><h1>{model.name}</h1>
  </header>
  case 'copy':return <p data-part={block.id}>{block.body}</p>
  case 'buy':return <div data-part={block.id}>
   <strong>{model.currency} {model.price.toFixed(2)}</strong>
   {picker??<BuyPanel key={model.sku} sku={model.sku} sizes={model.sizes}/>}
  </div>
  case 'delivery':
  case 'local-offer':return slots[block.kind]
  default:throw Error('Unknown normalized block')
 }
}

export default function Registry({model,slots,picker}){
 return model.blocks.map(block=><Fragment key={block.id}>
  {renderBlock(block,model,slots,picker)}
 </Fragment>)
}
