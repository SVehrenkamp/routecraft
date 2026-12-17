'use client'
import Link from 'next/link'
import { useState } from 'react'
import { basePath,stores,storeName } from '../../../../lib/migration/navigation.mjs'
import { usePicker,useTrace } from './use-trace'

const token=id=>id?.slice(0,6)||'…'
const signed=value=>value>0?'+'+value:String(value)
function explain(row){
 const {action,change:c}=row
 if(c.staleStore)return 'Delivery still shows '+storeName(row.store)+'. The current store is '+storeName(row.cookie)+'. Refresh the route to resolve delivery again.'
 if(action==='Expire tag')return 'The server entry expired. Refresh the route to request the latest catalog revision.'
 if(c.stalePrice)return 'The page shows r'+row.revision+' while the catalog has r'+row.origin+'. Try Refresh route, then Expire tag and refresh again.'
 if(action==='Compare list')return 'The comparison list belongs to the shared layout. Follow the product link and check whether it survives.'
 if(action==='Pick size')return 'Size lives inside the product. Switch jackets, then go Back and compare the picker IDs.'
 if(action==='Reload')return 'A new document recreated the layout and picker. The session cookie and server cache have independent lifetimes.'
 if(c.outcome==='Restored view')return 'The browser returned to a previous server result. Compare its render number with the picker ID to see whether local state survived.'
 if(c.outcome==='Same view')return 'The product view has the same server marker. Check the cookie and catalog revision for changes outside this view.'
 if(c.cache==='Hit')return 'The server ran again and reused the public catalog. Delivery was checked separately for this request.'
 return 'Save the jacket to Compare, select a size and follow the product link. Watch the layout and picker below.'
}

function History({rows}){
 const [selection,setSelection]=useState(null)
 const current=rows.at(-1)
 const row=rows.find(item=>item.number===selection)||current
 if(!row)return null
 const previous=rows[rows.indexOf(row)-1]
 return <div className="nv-log">
  <div className="nv-row"><h2>Navigation history</h2><span>Latest 30 events · newest first</span></div>
  <div className="nv-journal">
   <div className="nv-list" tabIndex={0} role="region" aria-label="Navigation events">
    <div className="nv-columns nv-labels"><span>Event</span><span>View</span><span>Renders</span><span>API</span><span>Location</span></div>
    {[...rows].reverse().map(item=><button key={item.number} className="nv-columns" aria-pressed={row.number===item.number}
     onClick={()=>setSelection(item.number===current.number?null:item.number)}>
     <span><small>{item.number}</small>{item.action}</span>
     <span>{item.sku} #{item.render}</span>
     {[item.change.renders,item.change.reads,item.change.locations].map((count,i)=>
      <b key={i} className={count?'nv-mint':''}>{signed(count)}</b>)}
    </button>)}
   </div>
   <aside>
    <div className="nv-row"><span className="eyebrow">EVENT {row.number} / {row.action}</span>
     {row!==current&&<button onClick={()=>setSelection(null)}>Latest</button>}</div>
    <h3>{row.change.outcome} · #{row.render}</h3>
    <p>{explain(row)}</p>
    <dl>
     {previous&&<><dt>Product</dt><dd>{previous.sku} → {row.sku}</dd>
      <dt>Size selection</dt><dd>{previous.size||'unset'} → {row.size||'unset'}</dd></>}
     <dt>Route request</dt><dd>{row.request}</dd>
     <dt>Layout · {token(row.layout)}</dt><dd>{row.change.layout} · {row.saved||'empty'}</dd>
     <dt>Picker · {token(row.picker)}</dt><dd>{row.change.picker} · {row.size||'unset'}</dd>
     <dt>Catalog entry</dt><dd>{row.change.cache}</dd>
     <dt>Displayed / origin</dt><dd>r{row.revision} / r{row.origin}</dd>
     <dt>Delivery / cookie</dt><dd>{storeName(row.store)} / {storeName(row.cookie)}</dd>
    </dl>
   </aside>
  </div>
 </div>
}

export default function Product({lab,view}){
 const selection=usePicker()
 const {last,rows,error,busy,saved,save,size,choose,inspect,refresh,back,forward}=useTrace(lab,view,selection)
 const other=view.sku==='atlas'?'alpine':'atlas'
 const held=saved.includes(view.sku)
 const disabled=busy||!last||!!error
 const stale=last?.change.staleStore||last?.change.stalePrice
 return <div className="nv">
  <div className="nv-row nv-title">
   <div><span className="eyebrow">THE CROSSING / NAVIGATION LAB</span>
    <h1>Navigation lifecycle</h1><p>Follow component state, server renders and cached product data across visits.</p>
   </div>
   <a href="/migration/navigation">↻ New run</a>
  </div>
  <div className="nv-toolbar">
   <button disabled={disabled||!last?.back} onClick={back}>← Back</button>
   <button disabled={disabled||!last?.forward} onClick={forward}>Forward →</button>
   <code>/navigation/…/{view.sku}</code>
   <button onClick={refresh} disabled={busy}>Refresh route</button>
   <button onClick={()=>location.reload()} disabled={busy}>Reload page</button>
  </div>
  <div className="nv-counts" aria-label="Latest event">
   <span>Route request<b>{last?.request??'…'}</b></span>
   <span>Server renders<b>{last?signed(last.change.renders):'…'}</b></span>
   <span>Page API reads<b>{last?signed(last.change.reads):'…'}</b></span>
   <span>Location calls<b>{last?signed(last.change.locations):'…'}</b></span>
  </div>
  <div className="nv-grid">
   <div className="nv-shop">
    <div className={'nv-hero '+view.sku}>
     <div><span className="eyebrow">NORTHSTAR / R{view.revision}</span>
      <h2>{view.name}</h2>
      <strong>${view.price.toFixed(2)}</strong>
     </div>
    </div>
    <div className="nv-pad">
     <div className="nv-row">
      <div className="nv-sizes" role="group" aria-label="Product size">
       {view.sizes.map(value=><button key={value} aria-pressed={size===value} disabled={disabled} onClick={()=>choose(value)}>{value}</button>)}
      </div>
      <button className="nv-save" aria-pressed={held} onClick={save} disabled={disabled}>{held?'✓ Saved':'+ Compare'}</button>
     </div>
     <p className="nv-delivery">Same-day delivery <b>{storeName(view.store)}</b></p>
     <Link className="nv-link" href={basePath(lab)+'/'+other} scroll={false} prefetch={false}>
      View {other==='atlas'?'Atlas Jacket':'Alpine Parka'} <span>→</span>
     </Link>
    </div>
   </div>
   <div className="nv-panel nv-pad">
    <div className="nv-row"><h2>Live state</h2><span className="eyebrow">RENDER #{view.render}</span></div>
    <div className="nv-tree">
     <div><span>Shared layout <small>{token(last?.layout)}</small></span><b>{saved.length?saved.join(' + '):'Compare empty'}</b></div>
     <div><span>Product page <small>[sku]</small></span><b>{view.sku} · r{view.revision}</b></div>
     <div><span>Size picker <small>{token(last?.picker)}</small></span><b>{size||'Unset'}</b></div>
    </div>
    <div className="nv-setting">
     <div><strong>Session store</strong><small>Cookie only</small></div>
     <div role="group" aria-label="Session store">{stores.map(store=>
      <button key={store} aria-pressed={last?.cookie===store} disabled={disabled||last?.cookie===store}
       onClick={()=>inspect('Store cookie',{action:'store',store})}>{storeName(store)}</button>)}</div>
    </div>
    <div className="nv-setting">
     <div><strong>Catalog · r{last?.origin??'…'}</strong><small>{view.sku} · read #{view.read}</small></div>
     <div><button disabled={disabled} onClick={()=>inspect('Publish',{action:'publish'})}>Publish +$1</button>
      <button disabled={disabled} onClick={()=>inspect('Expire tag',{action:'expire'})}>Expire tag</button></div>
    </div>
   </div>
  </div>
  <div className={'nv-notice'+(stale?' stale':'')} role="status">
   {busy?'Reading the current view…':last&&<><strong>{last.action} · {last.change.outcome}</strong> {explain(last)}</>}
  </div>
  {error&&<div role="alert">{error} <button onClick={()=>inspect('Check state')}>Retry diagnostics</button></div>}
  <History rows={rows}/>
  <details>
   <summary>What survives a navigation?</summary>
   <ol>
    <li>Save Atlas and choose a size. Follow the product link, then use your browser’s Back and Forward buttons. The shared layout owns Compare. The picker is keyed by SKU. Matching IDs indicate that React state survived. A repeated render number identifies the same server result.</li>
    <li>Switch stores. Only the session cookie changes. Compare the delivery label before and after Refresh route. Go Back and look for a restored view with an older store.</li>
    <li>Publish a higher price, refresh the route, then expire this SKU’s tag and refresh again. Reload page to replace the document and compare local state with the server cache.</li>
   </ol>
   <p>Prefetch is off. Document marks the first observation in a layout. Later events count completed product fetches with the Next.js <code>_rsc</code> parameter in Resource Timing. Missing timing entries can hide requests. The fixture independently counts product renders, public page API reads and private location calls. Store writes and diagnostic calls are excluded.</p>
   <p>A hit means a new render reused a cached public response. Reusing a view alone cannot identify the browser cache responsible. Public documents are cached per run and SKU for five minutes. Delivery uses the current session on each server render.</p>
   <p>Use one tab per run for attribution. The first row starts with cumulative fixture counts. Only the history log uses session storage. The Back and Forward shortcuts require a browser that exposes adjacent history entries in this run. Native browser navigation still works. Use a production build for cache experiments.</p>
  </details>
  <nav><a href="/migration/forge/navigation">Fix navigation in The Forge →</a><a href="/migration/cache">Explore the cache inspector →</a><a href="/migration/cart">Check stale cart data →</a></nav>
 </div>
}
