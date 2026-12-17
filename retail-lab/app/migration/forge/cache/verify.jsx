import { useEffect,useRef,useState } from 'react'
import { defaultSelection,profiles,validLab } from '../../../../lib/migration/cache-policy.mjs'

// Only fixed profiles and the trusted split implementation go to the inspector.
// Browsers scope the demo cookies to this run's freshly allocated path.
async function verify(signal){
 const start=await fetch('/migration/cache',{signal})
 const url=new URL(start.url)
 const lab=url.pathname.split('/').at(-1)
 if(url.origin!==location.origin||!validLab(lab)||url.pathname!=='/migration/cache/'+lab)throw Error('Missing inspector run.')
 const control=(data,signal)=>fetch(url.pathname+'/control',{
  method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(data),signal,redirect:'error',keepalive:true
 })
 const samples=[]
 async function record(response){
  if(!response.ok)throw Error('Cache inspector unavailable.')
  const doc=new DOMParser().parseFromString(await response.text(),'text/html')
  const data=doc.querySelector('[data-cache-sample]')?.dataset.cacheSample
  if(!data)throw Error('The inspector returned no sample.')
  samples.push(JSON.parse(data))
 }
 await record(start)
 try{
  for(const selection of [profiles.guest,profiles.member,{...profiles.member,market:'south'}]){
   const response=await control({action:'apply',market:'north',selection:{...defaultSelection,...selection}},signal)
   if(!response.ok)throw Error('Demo cookies could not be applied.')
   await record(await fetch(url.pathname,{signal,redirect:'error'}))
  }
 }finally{
  const cleared=await control({action:'clear-demo'},AbortSignal.timeout(5000))
  if(!cleared.ok)throw Error('The inspector could not clear its demo cookies.')
 }
 return samples
}

const expected=[
 ['north','Miss','request',null,null],
 ['north','Hit','cookie','store-north','store-west'],
 ['north','Hit','account','store-south','store-east'],
 ['south','Miss','account','store-south','store-east']
]
function matches(samples){
 return samples.length===4&&samples.every((item,i)=>{
  const [market,outcome,visitor,preferred,store]=expected[i]
  return item.market===market&&item.outcome===outcome&&item.delta===(outcome==='Hit'?0:1)&&
   item.visitor===visitor&&item.preferred===preferred&&item.store===store&&item.memoized&&item.locationReads===1&&
   item.price===samples[0].price+(market==='south'?5:0)
 })
}

export default function Verify(){
 const [samples,setSamples]=useState([]),[message,setMessage]=useState(''),[busy,setBusy]=useState(false)
 const active=useRef(null)
 useEffect(()=>()=>active.current?.abort(),[])
 async function run(){
  if(active.current)return
  const controller=new AbortController()
  active.current=controller
  setBusy(true)
  setSamples([])
  setMessage('')
  try{
   const rows=await verify(AbortSignal.any([controller.signal,AbortSignal.timeout(25000)]))
   setSamples(rows)
   setMessage(matches(rows)?'Verified · two catalog reads and four private location calls.':'Unexpected results. Check the production build, demo cookies and fixture traces.')
  }catch{setMessage('Verification failed. Check the local fixture, allow demo cookies and try again.')}
  finally{active.current=null;setBusy(false)}
 }
 return <div className="fc-verify">
  <div className="fg-row">
   <div><span className="eyebrow">LIVE NEXT.JS CHECK</span><h2>Verify the safe implementation</h2></div>
   <button className="gold-button" disabled={busy} onClick={run}>{busy?'Checking…':'Run safe reference →'}</button>
  </div>
  <p>Run four real Atlas requests against the cache inspector. The reference caches the public fetch and resolves delivery on every visit. This check uses temporary demo cookies scoped to a fresh lab. Your draft stays in the editor.</p>
  {samples.length>0&&<div className="fc-samples">{samples.map((row,i)=>
   <div key={i}><strong>{['No cookies','Guest','Member','Member'][i]} · {row.market}</strong>
    <span>{row.outcome} · ${row.price}</span>
    <span>Visitor · {row.visitor}</span>
    <span>Preferred · {row.preferred?.replace('store-','')||'none'}</span>
    <span>Delivery · {row.store?.replace('store-','')||'none'}</span>
    <span>{row.delta} origin / {row.locationReads} location</span>
   </div>
  )}</div>}
  <div className="fc-result" role="status">{message}</div>
 </div>
}
