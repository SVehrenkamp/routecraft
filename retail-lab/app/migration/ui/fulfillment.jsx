export function PendingFulfillment(){
 return <section className="delivery pending" data-fulfillment-status="pending" aria-busy="true"><span className="pulse" aria-hidden="true"/><div><small>PRIVATE REQUEST WORK</small><h2>Checking delivery availability</h2><p role="status">Resolving the session delivery store. Product availability has not changed.</p></div></section>
}
export function FulfillmentResult({result}){
 return <section className={'delivery '+result.status} data-fulfillment-status={result.status}>
  <span className="delivery-mark" aria-hidden="true">{result.status==='resolved'?'↳':'◇'}</span>
  <div><small>FULFILLMENT · {result.source||result.reason||'request-specific'}</small>
   <h2>{result.status==='resolved'?result.storeId:result.status==='unresolved'?'Choose a delivery store':'Delivery availability is temporarily unavailable'}</h2>
   <p>{result.message}</p></div>
 </section>
}
