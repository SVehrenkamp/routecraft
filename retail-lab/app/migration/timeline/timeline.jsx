'use client'
import { useEffect,useState } from 'react'
import { capture,stateAt } from '../../../lib/migration/timeline.mjs'
import Inspector from './inspector'

const ms=value=>value+' ms'
const pct=(value,total)=>100*value/total+'%'
const colors=['location','api','product','delivery']
const names=['Location','Page API','Product HTML','Delivery HTML']
const label=lane=>lane.router==='pages'?'Pages Router':'App Router'

function Lane({lane,total,at,selection,inspect}){
 const times=[lane.locationEnd,lane.pageEnd,lane.product,lane.delivery]
 const origin=[lane.locationStart,lane.pageStart,0,lane.pending]
 const pending=lane.pending!==null && lane.pending<lane.delivery
 return <div className="tl-lane">
  <div className="tl-lane-head"><h2>{label(lane)}</h2>
   <span>{lane.router==='pages'?'getInitialProps':lane.router==='reference'?'Suspense · reference':'Editable workspace'}</span>
   <b>{stateAt(lane,at)}</b></div>
  <div className="tl-rows">
   {colors.map((kind,i)=>{
    const end=times[i],start=origin[i],absent=end==null
    const width=absent?0:pct(end-start,total)
    const value=absent?'Blocked':ms(end)
    return <button key={kind} className={'tl-row tl-'+kind} aria-pressed={selection===kind}
     aria-label={label(lane)+' '+names[i]+' '+value}
     onClick={()=>inspect(kind,end??lane.blocked)}>
     <span>{names[i]}</span>
     <span className="tl-track" aria-hidden="true">
      {i<2&&!absent&&<i className="tl-span" style={{left:pct(start,total),width}}/>}
      {i===2 && lane.wait>0 && <i className="tl-gate" style={{left:pct(lane.waitFrom,total),width:pct(lane.wait,total)}}/>}
      {i===3 && pending && <i className="tl-pending" style={{left:pct(start,total),width}}/>}
      {i>=2 && !absent && <i className="tl-diamond" style={{left:pct(end,total)}}/>}
      {absent && <i className="tl-stop" style={{left:pct(lane.blocked,total)}}>×</i>}
      <i className="tl-cursor" style={{left:pct(at,total)}}/>
     </span>
     <strong>{value}</strong>
    </button>
   })}
  </div>
 </div>
}

function Player({lanes}){
 const [pages,app]=lanes
 const total=Math.max(...lanes.map(lane=>lane.duration),1)
 const [at,setAt]=useState(app.product!==null && app.product<app.locationEnd ? app.product : total)
 const [playing,play]=useState(false)
 const [selection,select]=useState({lane:0,kind:'product'})
 const focus=lanes[selection.lane]
 useEffect(()=>{
  if(!playing)return
  let frame,last=performance.now(),cursor=at
  function tick(now){
   cursor=Math.min(total,cursor+(now-last)/4)
   last=now
   setAt(Math.floor(cursor))
   if(cursor===total)play(false)
   else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[playing,total])
 function seek(value){play(false);setAt(value)}
 function inspect(lane,kind,time){select({lane,kind});seek(time)}
 const diff=pages.product-app.product
 const early=app.product!==null && app.product<app.locationEnd
 return <>
  <div className="tl-summary" role="status">
   <div><span className="eyebrow">PRODUCT HTML · FROM FIRST FIXTURE EVENT</span><h2>{pages.blocked!=null?'Both requests blocked':early?'Product streamed before location resolved':app.contract==='coupled'?'Location gates both pages':'Location finished before App product HTML'}</h2>
    <p>{pages.blocked!=null?'Location failed. Neither request could obtain a valid configuration.':app.contract==='coupled'?'Both loaders wait for the location decision before requesting product facts.':early?'App Router sent product HTML while fulfillment was pending. Pages waited for both results.':app.router==='workspace'?'Inspect the workspace await in experience.jsx and compare with the reference.':'Check the service order and HTML arrival times. A fast resolver or buffering can hide the streaming window.'}</p></div>
   {pages.product!==null && app.product!==null && <div className="tl-delta"><strong>{ms(Math.abs(diff))}</strong><span>{diff===0?'Same arrival':diff>0?'App product lead':'Pages product lead'}</span></div>}
  </div>
  <section className="tl-plot" aria-label="Measured request waterfall">
   <div className="tl-transport">
    <button onClick={()=>{if(at===total)setAt(0);play(!playing)}}>{playing?'Ⅱ Pause':at===total?'↺ Replay':'▶ Play'}</button>
    <div className="tl-scrub">
     <input type="range" aria-label="Timeline position" aria-valuetext={ms(at)} min={0} max={total} value={at} onChange={e=>seek(Number(e.target.value))}/>
     <div aria-hidden="true">{[0,.25,.5,.75,1].map(f=><span key={f}>{Math.round(total*f)}</span>)}</div>
    </div>
    <output>{ms(at)}</output>
   </div>
   {lanes.map((lane,index)=><Lane key={lane.router} lane={lane} total={total} at={at} selection={selection.lane===index?selection.kind:null} inspect={(kind,time)=>inspect(index,kind,time)}/>)}
   <div className="tl-legend"><span><i className="tl-gate"/>Location blocks product</span><span><i className="tl-pending"/>Pending delivery</span><span>◆ HTML received</span><span>¼ speed · Select a row to inspect</span></div>
  </section>
  <Inspector lane={focus} kind={selection.kind} title={label(focus)} />
  <details><summary>Raw events and measurement method</summary>
   <p>Both Atlas document requests use the current lab cookies. Each lane starts at its first fixture event, after cookie parsing. Service bars show work at the fixture. The numbers on the right show end times. Stripes mark the known dependency in the Pages loader or the coupled contract. Workspace code can introduce other waits. Diamonds mark when this browser read the HTML tags, before any hydration or paint measurement.</p>
   <p>Fixture and browser timestamps use the same local machine clock. Compilation, buffering and scheduling can affect the gap. The two captures run concurrently. Replay uses the same samples. A new run issues fresh requests.</p>
   <div className="tl-tables">{lanes.map(lane=><table key={lane.router}><caption>{label(lane)}</caption><tbody>
    {lane.events.map((event,index)=><tr key={index}><td>{event.kind} {event.storeId}</td><td>{ms(event.at)}</td></tr>)}
    {lane.pending!==null&&<tr><td>Pending HTML</td><td>{ms(lane.pending)}</td></tr>}
    </tbody></table>)}</div>
  </details>
 </>
}

export default function Timeline({initial}){
 const [settings,setSettings]=useState(initial)
 const [result,setResult]=useState(null)
 const [error,setError]=useState('')
 useEffect(()=>{
  const controller=new AbortController()
  const timer=setTimeout(async()=>{
   try{
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(30000)])
    const lanes=await Promise.all(['pages',settings.implementation].map(router=>capture(router,settings,signal)))
    if(!controller.signal.aborted)setResult(lanes)
   }catch(err){
    if(!controller.signal.aborted)setError(err.message)
   }
  },0)
  return ()=>{clearTimeout(timer);controller.abort()}
 },[settings])
 function run(change){
  setResult(null);setError('');setSettings({...settings,...change})
 }
 return <>
  <div className="tl-controls">
   <label>Page API<select value={settings.contract} onChange={e=>run({contract:e.target.value})}>
    <option value="independent">Independent of location</option><option value="coupled">Requires location</option></select></label>
   <label>Location service<select value={settings.scenario} onChange={e=>run({scenario:e.target.value})}>
    <option value="fast">Fast · 40 ms</option><option value="slow">Slow · 1,000 ms</option><option value="timeout">Timeout · 1,500 ms budget</option><option value="unavailable">Failure · HTTP 503</option></select></label>
   <label>App Router<select value={settings.implementation} onChange={e=>run({implementation:e.target.value})}>
    <option value="reference">Reference</option><option value="workspace">My workspace</option></select></label>
   <button className="gold-button" onClick={()=>run({})}>Run again ↻</button>
  </div>
  {error?<div className="tl-message" role="alert">Capture failed. {error} Check the local fixture and retry.</div>:result?<Player lanes={result}/>:<div className="tl-message" role="status"><i className="pulse"/>Reading both Atlas HTML streams…</div>}
 </>
}
