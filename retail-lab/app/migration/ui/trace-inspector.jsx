'use client'
import { useEffect,useRef,useState } from 'react'

export default function TraceInspector({run}){
 const [events,setEvents]=useState(null),[error,setError]=useState(''),[pending,setPending]=useState(false),active=useRef(null)
 useEffect(()=>{setEvents(null);setError('');setPending(false);return()=>active.current?.abort()},[run])
 async function inspect(){
  active.current?.abort()
  const controller=new AbortController();active.current=controller;setPending(true);setError('')
  try{
   const response=await fetch('/api/migration/trace/'+encodeURIComponent(run),{signal:controller.signal,cache:'no-store'})
   if(!response.ok)throw Error('The trace service could not be reached.')
   const data=await response.json()
   if(!controller.signal.aborted)setEvents(data.events)
  }catch(error){if(!controller.signal.aborted)setError(error.message)}
  finally{if(!controller.signal.aborted)setPending(false)}
 }
 const last=Math.max(1,...(events||[]).map(event=>event.at))
 return <section className="trace-inspector"><div className="trace-heading"><div><span className="eyebrow">ACTUAL LOCAL SERVICE EVENTS</span><h2>Inspect this request</h2></div><button onClick={inspect} disabled={pending}>{pending?'Reading trace…':events?'Refresh trace':'Read the trace'} <span aria-hidden="true">↳</span></button></div>
  <p>This reads diagnostics on demand. Times start at the first fixture event, not the browser click. No raw visitor IDs are recorded. The fixture keeps at most 100 recent runs.</p>
  <p role="status">{error||(events?.length===0?'No events are available for this run. Start a fresh request.':events?events.length+' recorded events':'')}</p>
  {events?.length>0&&<><div className="trace-counts">{['context-created','page:start','location:start','browser-observer'].map(kind=><span key={kind}><b>{events.filter(event=>event.kind===kind).length}</b>{kind}</span>)}</div><ol className="event-list">{events.map((event,index)=><li key={index}><code>{event.kind}</code><span className="event-track"><i style={{width:Math.max(1,event.at/last*100)+'%'}}/></span><b>{event.at} ms</b>{event.storeId&&<small>{event.storeId}</small>}</li>)}</ol></>}
 </section>
}
