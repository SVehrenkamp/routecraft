import { Fragment } from 'react'
import Picker from './picker'

export default function Product({model}){
 return model.blocks.map(block=>{
  switch(block.kind){
   case 'hero':return <Fragment key={block.id}>
    <img src="/routecraft/atlas.svg" width="624" height="192" fetchPriority="high" alt="Atlas Jacket" style={{width:'100%',height:'auto'}}/>
    <h1 data-product-heading={model.sku}>{model.name}</h1>
   </Fragment>
   case 'copy':return <p key={block.id}>{block.body}</p>
   case 'buy':return <section key={block.id}>
    <strong>{model.currency} {model.price}</strong>
    <Picker sku={model.sku} sizes={model.sizes}/>
   </section>
   default:throw Error('Unknown block')
  }
 })
}
