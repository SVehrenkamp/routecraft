'use client'
import { useEffect,useRef,useState } from 'react'
import { blockNames,choices,defaults,moveBlock,order } from '../../../lib/migration/composition.mjs'
import { observe,showMoment } from './observe'

const initial={...defaults,order}
const local=id=>id==='perk'||id==='shipping'
const ms=n=>Number.isFinite(n)?n+' ms':'—'
const owner=(id,client)=>local(id)?'Server slot':client?'Client':id==='purchase'?'Server + picker':'Server'
const delta=(at,old)=>Number.isFinite(at)&&Number.isFinite(old)?(at>old?'+':'')+(at-old)+' ms':'—'

function describe(options,sample){
 if(sample.error)return sample.error
 if(sample.rejected)return sample.rejected
 if(!sample.events)return sample.marks?.primary?'Product is in the DOM. Waiting for the remaining blocks…':'Waiting for the configured product…'
 if(options.contract==='coupled')return 'Location gates the page API. No configured block can render until the complete document arrives.'
 if(options.wait==='page')return 'The page API runs in parallel with location, but the parent waits for both before rendering the registry.'
 if(sample.marks.primary<sample.marks.shipping)return 'The hero arrived '+(sample.marks.shipping-sample.marks.primary)+' ms before delivery. The two store slots share one resolver.'
 return 'These blocks appeared in the same sample. A fast resolver or buffering can hide the fallback even with separate boundaries.'
}

function BlockInfo({id,options}){
 const client=options.registry==='client'
 const info={
  primary:['Hero','Name comes from the page document. The jacket artwork is local to the renderer.'],
  details:['Description','The renderer accepts a validated text field. The API cannot choose a component import or supply executable markup.'],
  purchase:['Purchase panel','The registry renders price. BuyPanel owns selection and receives only SKU and sizes. Confirm price and stock again at the cart.'],
  shipping:['Delivery','The server resolves the session delivery store, falling back to the preferred store. No store prompts a choice. An outage suppresses the delivery promise.'],
  perk:['Local offer','The same store decision selects a local perk. This block shares the delivery promise and never starts another location request.']
 }[id]
 const wait=options.contract==='coupled'?'Location → Page API → Registry':options.wait==='page'?'Page API + location → Registry':local(id)?'Page API → Suspense → Location result':'Page API → Registry'
 return <div className="cfg-detail">
  <div><strong>{info[0]}</strong><code>{id}</code></div>
  <p>{info[1]}</p>
  <b>{wait}</b>
  <p>{client?local(id)?'The client registry places this server-rendered slot. It never imports the resolver.':'The client registry receives the full public block model and two server slots. Its rendering helpers join the client graph.':'The registry stays on the server. Only the size selector needs client code in this product.'}</p>
 </div>
}

function Trace({events,options,sample}){
 const first=kind=>events.find(e=>e.kind===kind)
 const start=first('page:start'),end=first('page:ready')
 const location=first('location:start'),decision=events.find(e=>['location:ready','location:unavailable','location:timeout'].includes(e.kind))
 const max=Math.max(1,...events.map(e=>e.at))
 const width=n=>100*n/max+'%'
 return <div className="cfg-trace">
  <div className="cfg-row"><h2>Service trace</h2><span>Fixture clock · from request context</span></div>
  {[['Location',location,decision],['Page API',start,end]].map(([title,from,to])=>
   <div key={title} className="cfg-lane"><strong>{title}</strong><div>{from&&to&&<i style={{left:width(from.at),width:width(to.at-from.at)}}/>}</div>
    <code>{from&&to?from.at+'–'+to.at+' ms':'Blocked'}</code></div>)}
  <p>{decision?.storeId||decision?.status||decision?.kind.split(':')[1]} · {first('context-created')?.persona} · Visitor source {first('context-created')?.visitorSource}. Each run has one request snapshot. The inspector retrieves diagnostics separately.</p>
  <details><summary>Inspect the page contract and client props</summary>
   <div className="cfg-columns">
    <div><strong>API block manifest</strong>
     <pre>{end?JSON.stringify({version:end.version,blocks:end.blocks},null,2):'No document released'}</pre></div>
    <div><strong>Product client boundary</strong>
     {sample.rejected?<p>No product props crossed the boundary.</p>:options.registry==='client'?<>
      <pre>ClientRegistry{ '\n'}  model: sku, name, price, currency,{ '\n'}         sizes, blocks{ '\n'}  slots: delivery, local-offer</pre>
      <p>Only the projected model and rendered slots cross here. The raw page response, visitor ID and resolver stay on the server.</p>
     </>:<><pre>BuyPanel{ '\n'}  sku: atlas{ '\n'}  sizes: S, M, L</pre><p>Price and copy render on the server. Their output still travels in the response. These are prop shapes, not byte counts.</p></>}
     <p>Follow <code>app/composition/_parts/render.jsx</code> and <code>registry.jsx</code>. The two route entries import different registry modules. The controls live outside the measured storefront.</p>
    </div>
   </div>
  </details>
 </div>
}

export default function Studio(){
 const [options,setOptions]=useState(initial),[focus,setFocus]=useState('shipping')
 const [run,setRun]=useState(''),[sample,setSample]=useState({}),[pin,setPin]=useState(null)
 const [position,setPosition]=useState(null)
 const frame=useRef(null)
 function render(next){
  setPosition(null)
  setSample({})
  setOptions(next)
  setRun(crypto.randomUUID())
 }
 useEffect(()=>{render(initial)},[])
 useEffect(()=>{
  if(run)return observe(frame.current,run,setSample)
 },[run])
 useEffect(()=>{
  if(sample.events&&!sample.rejected)return showMoment(frame.current,sample,focus,position)
 },[sample,focus,position])
 const {events,marks={},pending={}}=sample
 const path='/composition/'+options.registry+'?'+new URLSearchParams({...options,run})
 const complete=!!events
 const scale=Math.max(1,...Object.values(marks),...Object.values(pending))
 const count=(...kinds)=>events?.filter(event=>kinds.includes(event.kind)).length??'…'
 const selected=options.registry==='client'
 function move(id,step){
  setFocus(id)
  render({...options,order:moveBlock(options.order,id,step)})
 }
 return <>
  <div className="cfg-heading cfg-row">
   <div><span className="eyebrow">THE CROSSING / RENDERING LAB</span>
    <h1>Configuration-driven rendering</h1>
    <p>Reorder the API blocks and see which parts of the product wait for location.</p>
   </div>
   <button className="gold-button" onClick={()=>render(options)}>↻ Render again</button>
  </div>
  <div className="cfg-controls">
   {Object.entries(choices).map(([key,[label,...values]])=><label key={key}>{label}
    <select value={options[key]} onChange={event=>render({...options,[key]:event.target.value})}>
     {values.map(([value,text])=><option key={value} value={value}>{text}</option>)}
    </select>
   </label>)}
  </div>
  <div className="cfg-summary" data-ready={complete?'yes':'no'}>
   <span><b>{count('page:start','page:blocked')}</b> Page API calls</span>
   <span><b>{count('location:start')}</b> Location calls</span>
   <span><b>{ms(marks.primary)}</b> Hero DOM</span>
   <span><b>{ms(marks.shipping)}</b> Delivery DOM</span>
   <button disabled={marks.primary==null||!complete} onClick={()=>setPin({options,marks})}>Pin this run</button>
  </div>
  {pin&&<div className="cfg-pin cfg-row"><div>Pinned · {Object.keys(choices).map(k=>pin.options[k]).join(' / ')}<br/>
   Hero {ms(pin.marks.primary)} → {ms(marks.primary)} ({delta(marks.primary,pin.marks.primary)}) · Delivery {ms(pin.marks.shipping)} → {ms(marks.shipping)} ({delta(marks.shipping,pin.marks.shipping)})</div>
   <button onClick={()=>setPin(null)}>Unpin</button></div>}
  <div className="cfg-note" role={sample.error?'alert':'status'}>{describe(options,sample)}
   {complete&&!sample.rejected&&options.release==='optional'&&<strong> Skipped optional campaign-v2. The supported blocks keep their order.</strong>}
  </div>
  <div className="cfg-columns">
   <div className="cfg-panel">
    <div className="cfg-top cfg-row"><h2>CMS order</h2><span>First DOM appearance</span></div>
    {options.order.map((id,index)=><div className="cfg-block" key={id}>
     <button className="cfg-pick" aria-pressed={focus===id} onClick={()=>setFocus(id)}>
      <span className="cfg-number">0{index+1}</span>
      <span>{blockNames[id]}<small className={local(id)?'cfg-local':selected?'cfg-client':''}>{owner(id,selected)}</small></span>
      <span className="cfg-bar"><i style={{width:(marks[id]||pending[id]||0)/scale*100+'%'}}/>
       {pending[id]!=null&&<em style={{left:pending[id]/scale*100+'%'}}/>}</span>
      <span className="cfg-time">{marks[id]!=null?ms(marks[id]):pending[id]!=null?'Fallback':sample.rejected?'Held':'…'}</span>
     </button>
     {[-1,1].map(step=>{
      const direction=step===1?'down':'up'
      return <button key={step} className="cfg-move" aria-label={'Move '+blockNames[id]+' '+direction}
       disabled={!options.order[index+step]} onClick={()=>move(id,step)}>{step===1?'↓':'↑'}</button>
     })}
    </div>)}
    <BlockInfo id={focus} options={options}/>
   </div>
   <div className={'cfg-panel cfg-preview'+(sample.rejected?' cfg-rejected':'')}>
    <div className="cfg-top cfg-row"><h2>{position===null?'Live storefront':'Storefront replay'}</h2><span>{options.registry} registry</span></div>
    {run&&<iframe key={run} ref={frame} title="Configured product" src={path} inert={position!==null}/>}
    {!sample.marks&&!sample.error&&<div className="cfg-loading">Requesting the page document…</div>}
    {sample.error&&<p>{sample.error}</p>}
    {!sample.rejected&&<div className="cfg-replay">
     <div className="cfg-row">
      <label htmlFor="cfg-time">{position===null?'Replay DOM':'Replay · '+ms(position)}</label>
      <button disabled={!complete} onClick={()=>setPosition(position===null?Math.max(0,scale-1):null)}>{position===null?'Before last reveal':'Return to live'}</button>
     </div>
     <input id="cfg-time" type="range" min="0" max={scale} value={position??scale} disabled={!complete}
      aria-label="Replay DOM" aria-valuetext={ms(position??scale)} onChange={e=>setPosition(Number(e.target.value)===scale?null:Number(e.target.value))}/>
    </div>}
   </div>
  </div>
  <p className="cfg-method">Select a block to highlight it. Gold ticks mark observed fallbacks. Replay reconstructs visibility from DOM samples since navigation, excluding hidden staging nodes. Times include browser scheduling and do not measure paint or hydration.</p>
  {events&&<Trace events={events} options={options} sample={sample}/>}
 </>
}
