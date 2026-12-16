const duration=(start,end)=>(end-start)+' ms'

function explanation(lane,kind){
 const pages=lane.router==='pages',coupled=lane.contract==='coupled'
 const source=pages?'lib/migration/pages-comparison.mjs':'lib/migration/load.js'
 const view='migration/'+lane.router+'/experience.jsx'
 if(kind==='location'){
  const outcome=lane.locationResult==='timeout'?'The 1,500 ms request budget expired.':lane.locationResult==='unavailable'?'The resolver returned HTTP 503.':lane.store?'Delivery used '+lane.store+'.':'No valid store hint was available.'
  return ['Store resolution took '+duration(lane.locationStart,lane.locationEnd),
   outcome+' The resolver runs once for this document. A preferred store and a session SDD store can differ. The reference policy uses the valid SDD hint first.',
   'lib/migration/operations.mjs','resolveDelivery(context, scenario)']
 }
 if(lane.blocked!=null)return ['The page contract rejected the request',
  'The resolver failed and the page API requires a decision. No product facts were returned. Switch the API to independent to see delivery fail separately.',
  source,'requestPage(…, location)']
 if(kind==='api')return ['Page service took '+duration(lane.pageStart,lane.pageEnd),
  coupled?'The loader waits for location before calling the page API. A Suspense boundary downstream cannot start this request earlier.':'The page API can return public facts without a store. Both renderers start this read alongside location resolution.',
  source,coupled?(pages?'await fulfillment → requestPage(…, location)':'await loadDelivery(…) → requestPage(…, location)'):'requestPage(…, undefined)']
 if(kind==='delivery')return [
  lane.deliveryStatus==='unavailable'?'Delivery unavailable':lane.store?'Delivery for '+lane.store:'Store selection required',
  lane.pending!==null && lane.pending<lane.delivery?'The browser received a placeholder at '+lane.pending+' ms. The final delivery section followed '+duration(lane.pending,lane.delivery)+' later.':
  'No separate pending interval was observed in the HTML stream. The resolver may already have settled or the response may have been buffered.',
  pages?'pages/legacy/[sku].jsx':view,'<FulfillmentResult … />']
 if(coupled)return ['Location held the page API for '+lane.wait+' ms',
  'The striped span marks the resolver on the critical path. Product HTML also needs the page read and rendering after location finishes.',
  source,pages?'await fulfillment → requestPage(…, location)':'await loadDelivery(…) → requestPage(…, location)']
 if(pages)return [lane.wait?'Location held ready page data for '+lane.wait+' ms':'Location added no wait after page data',
  'getInitialProps returns both results together. The page service finished at '+lane.pageEnd+' ms and the resolver settled at '+lane.locationEnd+' ms. The stripes show how long the completed page data waited for location.',
  source,'await Promise.all([product, fulfillment])']
 if(lane.router==='workspace')return ['Inspect your render boundary',
  'The service finished at '+lane.pageEnd+' ms. Product HTML arrived at '+lane.product+' ms. Check whether your component awaits fulfillment before returning the product. Transport buffering can also delay arrival.',
  view,'Experience({ model, fulfillment })']
 return ['Only delivery waits for location',
  'The product sits outside Suspense. The page service finished at '+lane.pageEnd+' ms and product HTML arrived at '+lane.product+' ms. The delivery component awaits its own result.',
  view,'<ProductView />  <Suspense> … </Suspense>']
}

export default function Inspector({lane,kind,title}){
 const [heading,description,file,code]=explanation(lane,kind)
 return <div className="tl-inspector" aria-live="polite">
  <div><span className="eyebrow">{title.toUpperCase()} / {kind.toUpperCase()}</span>
   <h2>{heading}</h2><p>{description}</p></div>
  <div><code>{code}</code><small>{file}</small>
   <p>{lane.persona} · visitor from {lane.visitor} · {lane.snapshots} context {lane.snapshots===1?'read':'reads'}</p></div>
 </div>
}
