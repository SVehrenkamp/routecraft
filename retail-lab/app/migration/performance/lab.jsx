'use client'
import { useEffect,useRef,useState } from 'react'
import { catalogDelay,controls,defaults,delays,networks,summarize } from '../../../lib/performance/settings.mjs'

const number=n=>Math.round(n).toLocaleString('en-US')
const format=(n,unit='ms')=>n==null?'—':unit==='bytes'?(n/1024).toFixed(2)+' KiB':number(n)+(unit==='ms'?' ms':'')
const diff=(n,unit)=>n==null?'—':n===0?'Same':(n>0?'+':'−')+format(Math.abs(n),unit)
const profile=s=>networks[s.network].name+' · '+delays[s.scenario]+' ms · '+s.contract+' · '+s.catalog+' catalog · '+s.assets+' assets'
const routers=['pages','app']
const labels={pages:'Pages Router',app:'App Router'}

function Legend(){
 return <div className="pf-legend">{routers.map(key=><span key={key}><i className={key}/>{labels[key]}</span>)}</div>
}

function Plan({settings}){
 const coupled=settings.contract==='coupled'
 const location=delays[settings.scenario],api=catalogDelay[settings.catalog]
 const product=coupled?location+api:api,complete=Math.max(location,product)
 return <div className="pf-plan">
  <div className="pf-row"><div><span className="eyebrow">BEFORE THE RUN · MODEL</span><h2>What holds the product?</h2></div><Legend/></div>
  <p>Expected server waits from fixture delays only. Run the pair to measure browser timings.</p>
  {routers.map(key=>{
   const wait=key==='pages'?complete:product
   return <div key={key} className="pf-path">
    <strong>{labels[key]}</strong>
    <div className="pf-track"><i className={key} style={{width:100*wait/complete+'%'}}/></div>
    <b>{format(wait)}</b>
   </div>
  })}
  <div className="pf-columns">
   <div><strong>Pages · optimized SSR</strong><p>{coupled?'Resolve location before the API can return the configured page.':'Start both reads together. getInitialProps waits for the page and delivery before returning props.'} React Query hydrates only the trimmed model.</p></div>
   <div><strong>App · streaming SSR</strong><p>{coupled?'The API needs location first. A Suspense boundary around delivery cannot release the product sooner.':'Start both reads together. Render the page when its model arrives and resolve delivery inside Suspense.'} The size picker owns local state.</p></div>
  </div>
 </div>
}

function Comparison({run}){
 const [sample,setSample]=useState(0)
 const {settings,pairs}=run
 const selected=sample?pairs[sample-1]:null
 const rows=summarize(selected?[selected]:pairs)
 const times=rows.filter(r=>r.unit==='ms')
 const max=Math.max(1,...times.flatMap(r=>[r.pages,r.app]))
 const product=times.find(r=>r.key==='product')
 const delivery=times.find(r=>r.key==='delivery')
 return <div className="pf-results">
  <div className="pf-row">
   <div><span className="eyebrow">CAPTURE {run.id} / CHROMIUM {pairs[0].chromium.split('.')[0]}</span>
    <h2>{sample?'Pair '+sample:pairs.length===1?'One measured pair':'Median of '+pairs.length+' pairs'}</h2>
    <p>{profile(settings)}</p></div>
   {pairs.length>1&&<label>Inspect sample<select value={sample} onChange={e=>setSample(Number(e.target.value))}>
    <option value="0">All · medians</option>{pairs.map((p,i)=><option key={i} value={i+1}>Pair {i+1} · {labels[p.first]} first</option>)}
   </select></label>}
  </div>
  <p className="pf-caption">Differences show App minus Pages. Negative values mean earlier milestones or fewer bytes.</p>
  <div className="pf-report">
   <div><small>App − Pages · product DOM</small><strong>{diff(product.delta)}</strong></div>
   <div><small>Delivery DOM</small><strong>{diff(delivery.delta)}</strong></div>
   <div><small>LCP candidate</small><strong>{diff(times.find(r=>r.key==='lcp').delta)}</strong></div>
   <div><small>JS transfer</small><strong>{diff(rows.find(r=>r.key==='transfer').delta,'bytes')}</strong></div>
  </div>
  <div className="pf-row"><h3>From navigation start</h3><Legend/></div>
  <div className="pf-scale"><span>0 ms</span><span>{format(max)}</span></div>
  {times.map(row=><div className="pf-metric" key={row.key}>
   <strong>{row.label}</strong>
   <div>{routers.map(key=><div className="pf-lane" key={key}>
    <div className="pf-track"><i className={key} style={{width:100*(row[key]||0)/max+'%'}}/></div>
    <b><span className="pf-sr">{labels[key]} </span>{format(row[key])}</b>
   </div>)}</div>
  </div>)}
  <p className="pf-caption">Product DOM marks the heading. Picker mounted marks its React effect. The runner verifies a size change after collecting paint entries. LCP is the last candidate observed before that test.</p>
  <table><caption>Payload and upstream work</caption>
   <thead><tr><th>Metric</th><th>Pages</th><th>App</th><th>App − Pages</th></tr></thead>
   <tbody>{rows.filter(r=>r.unit!=='ms').map(row=><tr key={row.key}><th>{row.label}</th>
    <td>{format(row.pages,row.unit)}</td><td>{format(row.app,row.unit)}</td><td>{diff(row.delta,row.unit)}</td></tr>)}</tbody>
  </table>
  <p className="pf-caption">Body sizes are encoded bytes before decompression. JS transfer includes estimated headers and can be zero on a cache hit. The page service receives one call per render. A warm catalog skips its origin read.</p>
  {(selected||pairs.length===1)&&<><h3>Service spans from request context</h3><PairDetails pair={selected||pairs[0]}/></>}
 </div>
}

function PairDetails({pair}){
 return <div className="pf-columns">
  {routers.map(key=>{
   const item=pair[key]
   return <div key={key}><strong>{labels[key]} · {key===pair.first?'first':'second'}</strong>
    <p>Location {item.locationStart}–{item.locationEnd} ms<br/>Page API {item.pageStart}–{item.pageEnd} ms · {item.cache}<br/>
     LCP element · {item.element||'unavailable'}<br/>Zero-transfer scripts · {item.cachedScripts} of {item.scripts}</p>
   </div>
  })}
 </div>
}

function History({runs,current,choose}){
 function download(){
  const url=URL.createObjectURL(new Blob([JSON.stringify({format:'routecraft-performance-v1',networks,runs},null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='routecraft-performance.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 return <div className="pf-history">
  <div className="pf-row"><h2>Session comparisons</h2><button onClick={download}>Export JSON ↓</button></div>
  <p>Select a capture to restore its settings and results. The latest ten stay here until you leave.</p>
  {runs.map(run=>{
   const metric=summarize(run.pairs).find(r=>r.key==='product')
   return <button className="pf-entry" key={run.id} aria-pressed={current===run.id} onClick={()=>choose(run)}>
    <span>#{run.id} · {profile(run.settings)} · {run.pairs.length}×</span>
    <b>Product DOM · {format(metric.pages)} → {format(metric.app)}</b>
   </button>
  })}
 </div>
}

export default function Lab({development}){
 const [settings,setSettings]=useState(defaults),[runs,setRuns]=useState([]),[current,setCurrent]=useState(null)
 const [progress,setProgress]=useState(''),[message,setMessage]=useState('')
 const active=useRef(null)
 useEffect(()=>()=>active.current?.abort(),[])
 const network=networks[settings.network]
 const busy=!!progress
 async function capture(){
  if(active.current)return
  const controller=new AbortController()
  active.current=controller
  const pairs=[]
  setMessage('')
  try{
   for(let i=0;i<Number(settings.repeats);i++){
    const first=i%2?'app':'pages'
    setProgress('Pair '+(i+1)+' of '+settings.repeats+' · '+labels[first]+' first')
    const response=await fetch('/api/migration/performance',{method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({...settings,first}),signal:controller.signal})
    const pair=await response.json()
    if(!response.ok)throw Error(pair.error||'Capture failed.')
    pairs.push(pair)
   }
   const run={id:(runs[0]?.id||0)+1,at:new Date().toISOString(),development,settings,pairs}
   setRuns([run,...runs.slice(0,9)])
   setCurrent(run)
  }catch(error){
   setMessage(controller.signal.aborted?'Stopped. Incomplete results were discarded.':error.message)
  }finally{active.current=null;setProgress('')}
 }
 function choose(run){
  if(busy)return
  setSettings(run.settings)
  setCurrent(run)
  setMessage('')
 }
 return <>
  <div className="pf-title pf-row">
   <div><span className="eyebrow">THE CITADEL / BENCHMARK LAB</span>
    <h1>Performance engineering</h1>
    <p>One Atlas Jacket, two routers. Measure the wait for product, interaction and delivery.</p>
   </div>
   <button className={busy?'':'gold-button'} onClick={busy?()=>active.current?.abort():capture}>{busy?'Stop capture':'Run comparison →'}</button>
  </div>
  {development&&<p className="pf-warning">Development build · compiler and tooling affect the timings. Use a production build for comparisons.</p>}
  <fieldset aria-label="Comparison settings" disabled={busy}>
   {Object.entries(controls).map(([key,[label,values]])=><label key={key}>{label}
    <select value={settings[key]} onChange={e=>{setSettings({...settings,[key]:e.target.value});setCurrent(null);setMessage('')}}>
     {Object.entries(values).map(([k,v])=><option value={k} key={k}>{v}</option>)}
    </select></label>)}
  </fieldset>
  <div className={'pf-band'+(busy?' running':'')} role="status">
   {busy?<strong>{progress} · measuring two isolated visits…</strong>:<strong>{network.down?network.latency+' ms latency · '+network.down+' Mbps down · '+network.up+' Mbps up':'Local network · no shaping'}</strong>}
   {current&&!busy&&<span className="pf-sr">Capture {current.id} ready. Results follow.</span>}
   <span>390 × 844 · Chromium · direct entry</span>
  </div>
  {message&&<p className="pf-warning" role="alert">{message}</p>}
  {current?<Comparison key={current.id} run={current}/>:<Plan settings={settings}/>}
  {runs.length>0&&!busy&&<History runs={runs} current={current?.id} choose={choose}/>}
  <details>
   <summary>How the comparison works</summary>
   <p>Install Chromium with <code>npx playwright install chromium</code> in the lab. Each pair runs sequentially in headless Chromium with a new context per router. First position alternates within a series. Network shaping applies between browser and storefront. Service delays run separately on loopback.</p>
   <p>The optimized Pages fixture uses getInitialProps, React Query hydration and ProductContext. The App fixture uses a server registry and a delivery boundary. Both use identical public fields, artwork, size selector, store hints and one page API. The synthetic session resolves West for both. The coupled API requires that decision first.</p>
   <p>Cold public reads use a {catalogDelay.cold} ms origin delay. Warm runs prime a shared-service cache for this product in an isolated namespace with a {catalogDelay.warm} ms hit delay. Repeat visits prime browser assets separately. Each primer uses fast location and is excluded. Delivery is request-specific. These controls do not switch Next.js Data Cache or CDN policy.</p>
   <p>Service spans start at the fixture’s context event. Browser marks start at navigation. Paint collection closes 300 ms after load and the required DOM marks, before the size test. The viewport models a narrow screen on the host CPU. Use field telemetry for p75, INP, conversion and rollout decisions.</p>
  </details>
 </>
}
