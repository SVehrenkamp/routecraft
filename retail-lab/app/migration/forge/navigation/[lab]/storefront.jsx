'use client'
import Link from 'next/link'
import { useState } from 'react'
import { basePath,stores,storeName } from '../../../../../lib/migration/navigation.mjs'
import { useTrace } from '../../../navigation/[lab]/use-trace'
import { journeyChecks } from '../../../../../lib/forge/navigation-exercise.mjs'
import { useTools } from './navigation-lab'

const token=value=>value?.slice(0,6)||'…'
const delta=n=>n>0?'+'+n:String(n)
function explain(row,previous){
 const {change,action}=row
 if(change.staleStore)return 'Delivery shows '+storeName(row.store)+' but the cookie says '+storeName(row.cookie)+'. Refresh the route to resolve delivery again.'
 if(action==='Expire tag')return 'This SKU’s cache entry expired. The next render can read the new price.'
 if(change.stalePrice)return 'Showing r'+row.revision+' while the catalog is at r'+row.origin+'. A route refresh can reuse the cached document.'
 if(previous?.sku!==row.sku&&row.size&&change.picker==='Kept')return 'Size '+row.size+' carried over from '+previous.sku+'. The picker still belongs to the shared layout.'
 if(change.outcome==='Restored view')return 'An earlier server result returned. The picker was '+(change.picker==='Kept'?'preserved':'recreated')+' independently.'
 if(action==='Picker reset')return 'Changing the key created a new size picker. Compare stayed in the layout.'
 if(action==='Pick size')return 'Open the other product and compare the picker ID and selected size.'
 if(action==='Compare list')return 'The shared layout owns Compare. Pick a size and visit the other product.'
 if(action==='Reload')return 'The document recreated both components. Check the public cache and store separately.'
 if(change.cache==='Hit')return 'The server reused the public document and resolved delivery again.'
 if(action==='Refresh')return 'A fresh render checked the catalog and delivery. Look at the reads below.'
 if(action==='Product link')return 'The picker reset for this product. Switch stores, then use Back to inspect the previous product.'
 return 'Save this product to Compare, pick a size and open the other jacket.'
}

function History({rows}){
 const [selected,select]=useState(null)
 const row=rows.find(item=>item.number===selected)||rows.at(-1)
 if(!row)return null
 const previous=rows[rows.indexOf(row)-1]
 const {change}=row
 const proofs=journeyChecks(rows)
 return <section className="fn-log">
  <div className="fg-row"><h2>Navigation history</h2>
   <button aria-pressed={row===rows.at(-1)} onClick={()=>select(null)}>Follow latest</button>
  </div>
  <div className="fn-proofs" role="group" aria-label="Live exercises">
   {proofs.map(({label,event},i)=><button key={label} disabled={!event} onClick={()=>select(event)}>
    <b>{event?'✓ #'+event:i+1}</b>{label}
   </button>)}
  </div>
  <div className="fn-history">
   <div className="fn-events" role="group" aria-label="Navigation events">
    {[...rows].reverse().map(item=>
     <button key={item.number} aria-pressed={item===row} onClick={()=>select(item.number)}>
      <small>#{item.number}</small><strong>{item.action}</strong>
      <span>{item.sku}</span><b>{item.change.staleStore||item.change.stalePrice?'Stale':item.request}</b>
     </button>)}
   </div>
   <div className="fn-event" key={row.number}>
    <div className="fg-row"><strong>#{row.number} · {row.action}</strong><small>{change.outcome}</small></div>
    <p>{explain(row,previous)}</p>
    <dl>
     <dt>Layout · {token(row.layout)}</dt><dd>{change.layout} · {row.saved||'Compare empty'}</dd>
     <dt>Picker · {token(row.picker)}</dt><dd>{change.picker} · {previous?(previous.size||'Unset')+' → ':''}{row.size||'Unset'}</dd>
     <dt>Delivery / cookie</dt><dd>{storeName(row.store)} / {storeName(row.cookie)}</dd>
     <dt>Price / origin</dt><dd>r{row.revision} / r{row.origin}</dd>
     <dt>Route / public cache</dt><dd>{row.request} · {change.cache}</dd>
     <dt>Renders / reads / location</dt><dd>{[change.renders,change.reads,change.locations].map(delta).join(' / ')}</dd>
    </dl>
   </div>
  </div>
 </section>
}

export default function Storefront({lab,view}){
 const {plan,paused,selection,ready}=useTools()
 const path=basePath(lab,true)
 const {last,rows,error,busy,saved,save,size,choose,inspect,refresh,back,forward}=useTrace(lab,view,selection,{path,ready})
 const disabled=busy||!last||!!error||paused
 const other=view.sku==='atlas'?'alpine':'atlas'
 const held=saved.includes(view.sku)
 async function changeStore(store){
  if(await inspect('Store cookie',{action:'store',store})&&plan.storeRefresh)refresh()
 }
 async function publish(){
  if(!await inspect('Publish',{action:'publish'}))return
  if(plan.expire&&!await inspect('Expire tag',{action:'expire'}))return
  if(plan.priceRefresh)refresh()
 }
 const change=last?.change
 return <>
  <section className="fg-side fg-preview">
   <div className="fn-toolbar">
    <button disabled={disabled||!last?.back} onClick={back}>← Back</button>
    <button disabled={disabled||!last?.forward} onClick={forward}>Forward →</button>
    <button disabled={disabled} onClick={refresh}>↻ Refresh route</button>
   </div>
   <div className={'fn-product '+view.sku}>
    <span className="eyebrow">NORTHSTAR / {view.sku}</span>
    <h2>{view.name}</h2>
    <strong>${view.price.toFixed(2)}</strong>
   </div>
   <div className="fn-controls">
    <div className="fg-row">
     <div className="fn-group" role="group" aria-label="Size">
      {view.sizes.map(value=><button key={value} disabled={disabled} aria-pressed={size===value} onClick={()=>choose(value)}>{value}</button>)}
     </div>
     <button onClick={save} disabled={disabled} aria-pressed={held}>{held?'✓ Saved':'+ Compare'}</button>
    </div>
    <Link href={path+'/'+other} scroll={false} prefetch={false} aria-disabled={disabled}
     onClick={event=>{if(disabled)event.preventDefault()}}>View {other==='atlas'?'Atlas Jacket':'Alpine Parka'} →</Link>
    <div className="fn-identities">
     <span>Compare · {token(last?.layout)}<strong>{saved.join(' + ')||'Empty'}</strong></span>
     <span>Picker · {token(last?.picker)}<strong>{size||'Unset'}</strong></span>
    </div>
    <div className="fg-row fn-service" data-stale={change?.staleStore}>
     <div><strong>Delivery · {storeName(view.store)}</strong><small>Cookie · {last?storeName(last.cookie):'…'}</small></div>
     <div className="fn-group" role="group" aria-label="Change store">{stores.map(id=>
      <button key={id} disabled={disabled||last?.cookie===id} aria-pressed={last?.cookie===id} onClick={()=>changeStore(id)}>{storeName(id)}</button>)}</div>
    </div>
    <div className="fg-row fn-service" data-stale={change?.stalePrice}>
     <div><strong>Price · r{view.revision}</strong><small>Origin · r{last?.origin??'…'}</small></div>
     <button disabled={disabled} onClick={publish}>Publish +$1</button>
    </div>
   </div>
   <div className="fn-meters">
    <span>Route request<b>{last?.request||'…'}</b></span>
    <span>Renders<b>{last?delta(change.renders):'…'}</b></span>
    <span>API reads<b>{last?delta(change.reads):'…'}</b></span>
    <span>Location<b>{last?delta(change.locations):'…'}</b></span>
   </div>
   <div className="fn-feedback" role="status" data-stale={change?.staleStore||change?.stalePrice}>
    {paused?'Checks paused · finish editing tools.tsx.':error?<>{error} <button onClick={()=>inspect('Retry')}>Retry diagnostics</button></>:
     busy?'Reading the current view…':last&&<><strong>#{last.number} · {last.action} · {change.outcome}</strong>{explain(last,rows.at(-2))}</>}
   </div>
  </section>
  <History key={last?.number} rows={rows}/>
 </>
}
