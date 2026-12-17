import { Hero, Description, Price } from './readout'

export default function Registry({model,purchase}){
 return model.blocks.map(block=>{
  switch(block.kind){
   case 'hero':return <Hero key={block.id} name={model.name}/>
   case 'copy':return <Description key={block.id} body={block.body}/>
   case 'buy':return <section key={block.id}>
    <Price currency={model.currency} price={model.price}/>
    {purchase}
   </section>
   default:throw Error('Unsupported block')
  }
 })
}
