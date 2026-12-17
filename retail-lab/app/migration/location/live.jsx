'use client'
import { useEffect, useRef, useState } from 'react'
import { ms, strategies, controls, effective } from '../../../lib/migration/location-plan.mjs'

// DOM marks are relative to the iframe navigation. Fixture durations use the
// service's clock. Never subtract values from those two different clocks.
function observe(frame,run,finish){
  let stopped=false
  const marks={},start=performance.now()
  const controller=new AbortController()
  const timer=setInterval(sample,16)
  function fail(){
    clearInterval(timer)
    if(!stopped)finish({error:true})
  }
  function sample(){
    try{
      if(performance.now()-start>22000)return fail()
      const doc=frame.contentDocument
      if(!doc||!doc.URL.includes(run))return
      const now=Math.round(frame.contentWindow.performance.now())
      for(const node of doc.querySelectorAll('[data-observe]')){
        if(node.closest('[hidden]'))continue
        const key=node.dataset.observe
        if(key==='error')return fail()
        marks[key]??=now
      }
      if(marks.blocked==null&&(marks.delivery==null||marks.product==null))return
      clearInterval(timer)
      trace().catch(fail)
    }catch{fail()}
  }
  async function trace(){
    const response=await fetch('/api/migration/trace/'+run,{cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(5000)])})
    if(!response.ok)throw Error()
    const {events}=await response.json()
    const find=kind=>events.find(e=>e.kind===kind)
    const page=find('page:start'),context=find('context-created'),resolver=find('location:start')
    const settled=events.find(e=>['location:ready','location:timeout','location:unavailable'].includes(e.kind))
    if(!context||!resolver||!settled||(!find('page:ready')&&!find('page:blocked')))throw Error()
    if(!stopped)finish({marks,events,context,cache:page?page.cache||'bypass':'blocked',
      locationMs:settled.at-resolver.at,locationCalls:events.filter(e=>e.kind==='location:start').length})
  }
  return ()=>{stopped=true;clearInterval(timer);controller.abort()}
}

export default function Live({options}){
  const frame=useRef(null)
  const [run,setRun]=useState(''),[sample,setSample]=useState(null)
  const [busy,setBusy]=useState(false),[pin,setPin]=useState(null)
  const [settings,setSettings]=useState(null)
  const pending=useRef(null)
  const stale=settings&&JSON.stringify(settings)!==JSON.stringify(options)
  useEffect(()=>()=>pending.current?.abort(),[])
  useEffect(()=>{
    if(run)return observe(frame.current,run,result=>{setSample(result);setBusy(false)})
  },[run])
  async function launch(){
    if(busy)return
    setBusy(true);setSample(null);setRun('');setSettings(options)
    const controller=new AbortController()
    pending.current=controller
    try{
      const response=await fetch('/location-preview/session',{method:'POST',headers:{'content-type':'application/json'},
        body:JSON.stringify(options),signal:AbortSignal.any([controller.signal,AbortSignal.timeout(15000)])})
      if(!response.ok)throw Error()
      const data=await response.json()
      setRun(data.run)
    }catch{setBusy(false);setSample({error:true})}
  }
  const ready=!!sample?.marks
  const summary=o=>[strategies[effective(o)],controls.contract[1][o.contract],controls.scenario[1][o.scenario],
    controls.persona[1][o.persona],'Preferred '+controls.preferred[1][o.preferred],'SDD '+controls.sdd[1][o.sdd],controls.visitor[1][o.visitor]].join(' · ')
  function result(label,options,data){
    return <div className="loc-reading">
      <strong>{label}</strong><span>{summary(options)}</span>
      <dl>
        <div><dt>Product DOM</dt><dd>{data.marks.blocked!=null?'Blocked':ms(data.marks.product)}</dd></div>
        <div><dt>{data.marks.blocked!=null?'Error DOM':'Delivery DOM'}</dt><dd>{ms(data.marks.delivery??data.marks.blocked)}</dd></div>
        <div><dt>Resolver</dt><dd>{ms(data.locationMs)}</dd></div>
        <div><dt>Catalog</dt><dd>{data.cache}</dd></div>
      </dl>
    </div>
  }
  return <section className="loc-live" id="live">
    <div className="loc-row"><div><div className="eyebrow">Live experiment · Next.js</div><h2>Test the prediction</h2></div>
      <button className="gold-button" onClick={launch} disabled={busy}>{busy?'Measuring…':'Run live request'}</button>
    </div>
    <p>Launch a real App Router document with isolated demo cookies. Pin a result, change one input above and run again.</p>
    <div role="status" className="loc-live-status">
      {sample?.error?'Could not read the visit. Check the fixture service, allow local cookies and retry.':
        stale?'Settings changed. The last visit still shows its original inputs.':
        ready?'Visit captured · '+sample.locationCalls+' resolver call · visitor from '+sample.context.visitorSource:
        busy?'Recording product and delivery DOM…':''}
    </div>
    <div className="loc-visit">
      {run&&<iframe ref={frame} key={run} src={'/location-preview/'+run} title="Live Atlas storefront"/>}
      {ready&&result('Latest',settings,sample)}
    </div>
    {pin&&result('Pinned',pin.options,pin.sample)}
    {(ready||pin)&&<div className="loc-tools">
      {ready&&<button onClick={()=>setPin({options:settings,sample})}>Pin result</button>}
      {pin&&<button onClick={()=>setPin(null)}>Clear pin</button>}
      {ready&&<details><summary>Service events</summary>
        <ol>{sample.events.map((event,i)=><li key={i}>{ms(event.at)} · {event.kind} {event.storeId||event.cache||''}</li>)}</ol>
      </details>}
    </div>}
    <a className="loc-jump" href="#strategies">↑ Change strategy or settings</a>
    <p className="loc-method">DOM times start at iframe navigation and exclude hidden staging nodes. They measure neither paint nor interaction readiness. Service events start at context creation. Priming, cookie setup and the model’s assumed hydration delay are excluded from live timing. Use a production build for comparisons.</p>
  </section>
}
