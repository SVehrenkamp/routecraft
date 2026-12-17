'use client'
import { useEffect,useRef } from 'react'
import { useCart,money,branch,units,key } from './use-cart'

function Control({label,choices,value,onChange,changed}){
 return <div className="tc-control">
  <span>{label} {changed&&<small>Changed</small>}</span>
  <div role="group" aria-label={label}>{choices.map(([id,text])=>
   <button key={id} aria-pressed={id===value} onClick={()=>onChange(id)}>{text}</button>)}</div>
 </div>
}

function Receipt({result,retry,busy}){
 if(!result)return <div className="tc-idle">
  <span className="eyebrow">03 / SERVER DECISION</span>
  <h2>Waiting for an add</h2>
  <p>Change a service value, then add the jacket without refreshing the offer. The cart service will compare the rendered offer with its own records.</p>
 </div>
 const {receipt,replay}=result
 const {issues,checked,shown,inCart,quantity,id}=receipt
 const blocked=issues.length>0
 const checks=[
  ['store','Pickup',branch(shown.store)+' → '+branch(checked.store),'Review the new store. Refresh the offer before adding again.'],
  ['price','Unit price',money(shown.cents)+' → '+money(checked.cents),'Review the new price. Refresh the offer before adding again.'],
  ['stock','Inventory',inCart+' in cart + '+quantity+' requested · '+checked.stock+' at '+branch(checked.store),'Reduce quantity or restore stock.']
 ]
 return <div className="tc-receipt" key={id+replay}>
  <span className="eyebrow">03 / LAST DECISION · {id.slice(0,8)}</span>
  <h2 className={blocked?'tc-hold':'tc-ok'}>{replay?'Replay · no new write':blocked?'Add blocked':units(quantity)+' added'}</h2>
  <p>{replay?(blocked?'Original add blocked. ':'Original add accepted. '):''}Offer v{shown.revision} checked against v{checked.revision}. {blocked?'Cart unchanged.':'Price and pickup confirmed at add time.'}</p>
  {checks.map(([issue,title,detail,advice])=>{
   const failed=issues.includes(issue)
   return <div className="tc-check" key={issue}>
    <b className={failed?'tc-hold':'tc-ok'}>{failed?'× Hold':'✓ Pass'}</b>
    <strong>{title}</strong><span>{detail}{failed&&<em>{advice}</em>}</span>
   </div>
  })}
  <button disabled={busy} onClick={retry}>Replay same request</button>
  <details>
   <summary>Inspect the add request</summary>
   <p>The browser passes the run ID and this command to the Server Action. The session cookie identifies the cart owner. The service resolves the price and store from its records.</p>
   <pre>{JSON.stringify(result.command,null,2)}</pre>
   <p>Reuse this ID for a lost response. Use a new ID after changing quantity or accepting a new offer.</p>
  </details>
 </div>
}

function Cart({lines}){
 const count=lines.reduce((sum,l)=>sum+l.quantity,0)
 return <aside className="tc-cart">
  <span className="eyebrow">SESSION CART</span>
  <h2>{units(count)}</h2>
  <div className="tc-lines">
   {lines.map(line=><div key={line.id}><span>{line.quantity} × M · {branch(line.store)}</span><b>{money(line.quantity*line.cents)}</b></div>)}
  </div>
  <div className="tc-total"><strong>Subtotal</strong><strong>{money(lines.reduce((sum,l)=>sum+l.quantity*l.cents,0))}</strong></div>
  <p>Prices reflect each add. No stock is reserved. Recheck every line at checkout.</p>
 </aside>
}

export default function CartLab({lab,initial}){
 const {data,shown,quantity,setQuantity,last,notice,uncertain,pending,busy,send,change}=useCart(lab,initial)
 const {current,product,lines,observed}=data
 const status=useRef(null)
 useEffect(()=>{
  if(last&&status.current.getBoundingClientRect().bottom>window.innerHeight){
   status.current.scrollIntoView({block:'start'})
  }
 },[last])
 const dirty=['store','cents','stock'].some(field=>shown[field]!==current[field])
 return <div className="tc">
  <div className="tc-intro">
   <div><span className="eyebrow">THE CROSSING / CART LAB</span>
    <h1>Transaction consistency</h1>
    <p>Change price, stock or pickup store between page render and Add to cart.</p>
   </div>
   <a href="/migration/cart">↻ New run</a>
  </div>
  <div className="tc-grid" id="offer">
   <div className="tc-shop">
    <div className="tc-banner">
     <span className="eyebrow">01 / SHOPPER · V{shown.revision}</span>
     <h2>{product.name}</h2>
     <strong>{money(shown.cents)}</strong>
    </div>
    <div className="tc-facts">
     <span>Size<b>{product.size}</b></span>
     <span>Pickup<b>{branch(shown.store)}</b></span>
     <span>Stock<b>{shown.stock} left</b></span>
     <label>Quantity<select disabled={busy} value={quantity} onChange={e=>setQuantity(Number(e.target.value))}>{[1,2,3].map(n=><option key={n}>{n}</option>)}</select></label>
    </div>
    <div className="tc-actions">
     <button className="gold-button" disabled={busy} onClick={()=>send({action:'add',id:key(),quantity,revision:shown.revision})}>Add to cart <span>{money(quantity*shown.cents)}</span></button>
     <button disabled={busy} onClick={()=>send({action:'read'},true)}>Refresh offer</button>
    </div>
   </div>
   <div className="tc-service">
    <div className="tc-row"><span className="eyebrow">02 / SERVICES · V{current.revision}</span>
     <button disabled={busy} onClick={()=>send({action:'read'})}>Sync services</button></div>
    <h2>Change the live values</h2>
    <fieldset disabled={busy}>
     <Control label="Unit price" value={current.cents} changed={shown.cents!==current.cents}
      choices={[product.base,product.base+1000].map(n=>[n,money(n)])} onChange={change('price')}/>
     <Control label="Pickup store" value={current.store} changed={shown.store!==current.store}
      choices={['store-north','store-west'].map(id=>[id,branch(id)])} onChange={change('store')}/>
     <Control label={'Stock at '+branch(current.store)} value={current.stock} changed={shown.stock!==current.stock||shown.store!==current.store}
      choices={[0,1,2,3].map(n=>[n,n])} onChange={change('stock')}/>
    </fieldset>
    <p>Each store tracks its own inventory. Changes here also affect other tabs on this run.</p>
   </div>
  </div>
  <div className="tc-status" role="status" aria-atomic="true" ref={status}>
   <strong className={dirty?'tc-hold':'tc-ok'}>{dirty?'Offer differs':'Values match'}</strong>
   <span>{pending?'Contacting cart service…':notice||'Try raising the price to '+money(product.base+1000)+', then add to cart.'}</span>
   {uncertain&&<button disabled={pending} onClick={()=>send(uncertain)}>Retry same request</button>}
   {last&&<a href="#offer">Back to offer ↑</a>}
  </div>
  <div className="tc-result">
   <Receipt result={last} retry={()=>send(last.command)} busy={busy}/>
   <Cart lines={lines}/>
  </div>
  <div className="tc-progress">
   <strong>Run challenges · {observed.length}/5</strong>
   {Object.entries({price:'Price hold',store:'Store hold',stock:'Stock hold',added:'Successful add',replay:'Safe replay'}).map(([id,text])=>
    <span className={observed.includes(id)?'tc-ok':''} key={id}>{observed.includes(id)?'✓':'○'} {text}</span>)}
  </div>
  <details>
   <summary>Trace the write and try a race between tabs</summary>
   <p>Open <a href={'/migration/cart/'+lab} target="_blank" rel="noreferrer">this run in another tab ↗</a>. Switch pickup there and submit here without syncing. The service checks the session’s current store even if both values on this screen still match.</p>
   <ol>
    <li>The single page fixture supplies the Atlas model. This exercise fixes size M. A rendered version identifies the offer the shopper saw.</li>
    <li>The Server Action reads a path-scoped cart cookie. The add sends a version, quantity and operation ID. The service looks up both offers and counts existing units at the active store.</li>
    <li>Price and store changes require review. A stock change alone is fine if enough units remain. Refresh offer reads the current version. Each new add has a fresh operation ID.</li>
    <li>Replay returns the original decision, even after inventory changes. In this local exercise, checks and writes share one synchronous operation in memory. Production needs durable atomic writes and a unique operation key per cart.</li>
   </ol>
   <p>Inspect <code>app/migration/cart/[lab]/actions.js</code> and <code>lib/migration/cart-fixture.mjs</code>. Runs expire after an hour, on fixture restart or when evicted.</p>
  </details>
  <nav><a href="/migration/forge/cart">Protect the cart in The Forge →</a><a href="/migration/cache">Explore cache freshness →</a><a href="/migration">Migration workbench →</a></nav>
 </div>
}
