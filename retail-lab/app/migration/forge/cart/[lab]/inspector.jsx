import { useState } from 'react'
import { evaluate } from '../../../../../lib/forge/cart-exercise.mjs'
import { branch,key,money,useCart } from '../../../cart/[lab]/use-cart'

function Comparison({facts,plan,paused,receipt,replay}){
 const {shown,checked,inCart,quantity}=facts
 const holds=evaluate(plan,facts)
 const labels={price:'Price',store:'Pickup',stock:'Stock'}
 const verdict=issues=>issues.length?'Hold · '+Object.keys(labels).filter(id=>issues.includes(id)).map(id=>labels[id]).join(', '):'Allow'
 const rows=[
  ['price',money(shown.cents),'—',money(checked.cents),shown.cents!==checked.cents],
  ['store',branch(shown.store),'—',branch(checked.store),shown.store!==checked.store],
  ['stock',shown.stock+' left',quantity+' requested',checked.stock+' left',quantity+inCart>checked.stock]
 ]
 return <div className="ft-inspector">
  <div className="fg-row">
   <h2>Transaction inspector</h2>
   <small>{receipt?(replay?'Replayed':'Receipt')+' · '+receipt.id.slice(0,6):'Next request'}</small>
  </div>
  <table>
   <thead><tr><th>Field</th><th>Rendered</th><th>{receipt?'Submitted':'Sending'}</th><th>{receipt?'At check':'Service'}</th></tr></thead>
   <tbody>
    <tr><th scope="row">Offer</th><td>v{shown.revision}</td><td>v{shown.revision}</td><td>v{checked.revision}</td></tr>
    {rows.map(([id,shownValue,submitted,current,hold])=><tr key={id} data-hold={hold}>
     <th scope="row">{labels[id]}</th><td>{shownValue}</td><td>{submitted}</td>
     <td>{hold&&<b aria-label="Needs review">! </b>}{current}</td>
    </tr>)}
   </tbody>
  </table>
  <p>{inCart} in cart at {branch(checked.store)} + {quantity} requested · {checked.stock} available</p>
  <div className="ft-verdict" aria-live="polite">
   <div><span>Draft</span><strong data-missed={!paused&&!!receipt&&verdict(receipt.issues)!==verdict(holds)}>{paused?'Analysis paused':verdict(holds)}</strong></div>
   <div><span>Server</span><strong data-blocked={!!receipt?.issues.length}>{receipt?
    (replay?'Replay · ':'')+(receipt.issues.length?verdict(receipt.issues):'Added'):'Awaiting add'}</strong></div>
  </div>
  {receipt&&<details>
   <summary>Inspect submitted intent</summary>
   <pre>{JSON.stringify({id:receipt.id,revision:shown.revision,quantity},null,2)}</pre>
   <p>Price and pickup are absent. The service resolves them from this offer and the session.</p>
  </details>}
 </div>
}

export default function Inspector({lab,initial,plan,paused}){
 const {data,shown,quantity,setQuantity,last,notice,uncertain,pending,busy,send,change}=useCart(lab,initial,initial.original)
 const {product,current,lines,replay}=data
 const [dismissed,dismiss]=useState(null)
 const receipt=data.receipt===dismissed?null:data.receipt
 const facts=receipt||{shown,checked:current,quantity,
  inCart:lines.filter(line=>line.store===current.store).reduce((n,line)=>n+line.quantity,0)}
 const total=lines.reduce((n,line)=>n+line.quantity*line.cents,0)
 const count=lines.reduce((n,line)=>n+line.quantity,0)
 return <div className="fg-side fg-preview">
  <div className="ft-product">
   <span className="eyebrow">SHOPPER · OFFER V{shown.revision}</span>
   <h2>{product.name}</h2>
   <strong>{money(shown.cents)}</strong>
   <span>Size {product.size} · {branch(shown.store)} pickup</span>
  </div>
  <div className="ft-commands">
   <label>Qty<select disabled={busy} value={quantity} onChange={e=>{setQuantity(Number(e.target.value));dismiss(data.receipt)}}>
    {[1,2,3].map(n=><option key={n}>{n}</option>)}
   </select></label>
   <button className="ft-add" disabled={busy||paused} onClick={()=>send({action:'add',id:key(),quantity,revision:shown.revision})}>Add to cart</button>
   <button disabled={busy} onClick={()=>send({action:'read'},true)}>Review latest offer</button>
  </div>
  <Comparison facts={facts} plan={plan} paused={paused} receipt={receipt} replay={replay}/>
  <div className="ft-cart">
   <strong>Cart · {count} {count===1?'unit':'units'} · {money(total)}</strong>
   {last&&<button disabled={busy} onClick={()=>send(last.command)}>Replay same request</button>}
  </div>
  <div className="ft-notice" role="status">
   {pending?'Contacting cart service…':notice||'Try Add to cart. The draft predicts locally. The Server Action enforces all three checks.'}
   {uncertain&&<button disabled={pending} onClick={()=>send(uncertain)}>Retry same request</button>}
  </div>
  <fieldset disabled={busy}>
   <legend>Change live services</legend>
   <div className="ft-services">
    <label>Unit price<select value={current.cents} onChange={e=>change('price')(Number(e.target.value))}>
     {[product.base,product.base+1000].map(n=><option key={n} value={n}>{money(n)}</option>)}
    </select></label>
    <label>Pickup store<select value={current.store} onChange={e=>change('store')(e.target.value)}>
     {['store-north','store-west'].map(id=><option key={id} value={id}>{branch(id)}</option>)}
    </select></label>
    <label>Stock at {branch(current.store)}<select value={current.stock} onChange={e=>change('stock')(Number(e.target.value))}>
     {[0,1,2,3].map(n=><option key={n}>{n}</option>)}
    </select></label>
   </div>
   <div className="fg-row"><button onClick={()=>send({action:'read'})}>Sync services</button>
    <a href="/migration/forge/cart">↻ New run</a></div>
  </fieldset>
 </div>
}
