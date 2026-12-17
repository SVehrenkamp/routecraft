'use client'
import { useEffect, useState } from 'react'
import { model, controls, defaults, strategies, storeLabel, ms } from '../../../lib/migration/location-plan.mjs'
import Graph from './graph'
import Live from './live'

function Inputs({options,change,plan}){
  const {who}=plan
  const field=key=>{
    const [title,values]=controls[key]
    return <label>{title}
      <select value={options[key]} onChange={event=>change({[key]:event.target.value})}>
        {Object.entries(values).map(([id,name])=><option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  }
  return <aside className="loc-inputs" aria-label="Request settings">
    <div className="loc-row"><h2>Request settings</h2><button onClick={()=>change(defaults)}>Reset</button></div>
    {field('contract')}
    <div className="loc-pair">{field('scenario')}{field('catalog')}</div>
    <div className="loc-rule">{options.contract==='coupled'?'Shared cache bypassed for this store-dependent contract.':
      plan.warm?'5 ms fixture hit · delivery stays private.':'140 ms origin read · public Atlas facts only.'}</div>
    <h3>Identity &amp; cookies</h3>
    {field('persona')}
    <div className="loc-pair">{field('preferred')}{field('sdd')}</div>
    {field('visitor')}
    <dl>
      <div><dt>Attribution</dt><dd>{who.source==='request'?'Request only':who.source==='account'?'Account':options.visitor==='rotate'?'Rotated cookie':'Visitor cookie'}</dd></div>
      <div><dt>Preference</dt><dd>{storeLabel(who.preferredStoreId)} · {who.preference}</dd></div>
      <div><dt>SDD hint</dt><dd>{options.sdd==='invalid'?'Rejected':storeLabel(who.sddStoreId)}</dd></div>
    </dl>
    <p>SDD means same-day delivery. A session hint takes priority over preference. Visitor IDs never grant membership.</p>
  </aside>
}

function Comparison({options,choose}){
  return <section className="loc-matrix">
    <div className="eyebrow">Same inputs · modeled</div><h2>Compare strategies</h2>
    <p>Select a row to inspect that path. Wait counts only the delay location adds to product HTML. Catalog origin counts upstream reads on a cache miss. Delivery includes unresolved and unavailable states.</p>
    <div className="loc-line"><span>Strategy</span><span>Product</span><span>Wait</span><span>Delivery</span></div>
    {Object.entries(strategies).map(([id,name])=>{
      const p=model({...options,strategy:id})
      return <button key={id} className="loc-line" aria-pressed={options.strategy===id} onClick={()=>choose(id)}>
        <b>{name}</b><span>{p.rejected?'Blocked':ms(p.product)}</span><span>{ms(p.wait)}</span><span>{ms(p.end)}</span>
      </button>
    })}
    <details><summary>Model assumptions &amp; cache boundaries</summary>
      <p>Each visit uses one request snapshot. Account attribution takes precedence over a visitor cookie. A missing anonymous ID lasts one request. A preferred-store cookie survives a browser session. Session SDD hints expire separately. Real store eligibility requires an authoritative check.</p>
      <p>The model starts after context creation. It excludes transport, rendering overhead and CPU work. A browser strategy adds an illustrative 300 ms before the delivery fetch. A 503 takes 80 ms and a timeout stops at 1,500 ms. Parallel join models the same wait as Pages SSR. All live strategies run on App Router.</p>
      <p>The simulated service cache is scoped to a single test and a public Atlas SKU in one market. Warm visits prime it before measurement. It models upstream reuse, separate from Next.js caching. Never cache the shopper’s selected store, visitor ID or a mixed response under a public product key.</p>
      <p>The fixture treats a missing store as a completed, unresolved decision. A coupled API can still return a product in this case. If the resolver fails, that API refuses to release product facts. The independent API can still render the product.</p>
    </details>
  </section>
}

export default function Lab(){
  const [options,setOptions]=useState(defaults)
  const [focus,setFocus]=useState(null)
  const [time,setTime]=useState(null)
  const [playing,setPlaying]=useState(false)
  const plan=model(options),at=time??plan.end
  const node=plan.nodes[focus]||plan.nodes.html
  function change(patch){
    setPlaying(false);setTime(null)
    setOptions({...options,...patch})
    setFocus(null)
  }
  useEffect(()=>{
    if(!playing)return
    const interval=setInterval(()=>setTime(t=>Math.min(plan.end,t+10)),40)
    return ()=>clearInterval(interval)
  },[playing,plan.end])
  useEffect(()=>{if(at===plan.end)setPlaying(false)},[at,plan.end])
  function toggle(){
    if(at===plan.end)setTime(0)
    setPlaying(!playing)
  }
  return <>
    <div id="strategies" className="loc-strategies" role="group" aria-label="Resolution strategy">
      {Object.entries(strategies).map(([id,label],i)=>
        <button key={id} aria-pressed={options.strategy===id} onClick={()=>change({strategy:id})}>
          <span>0{i+1}</span>{label}</button>)}
    </div>
    <div className="loc-layout" id="request-plan">
      <div className="loc-board">
        <div className="loc-row loc-top"><h2>Dependency graph</h2><span className="loc-badge">Model · {strategies[plan.policy]}</span></div>
        <div className="loc-measures" aria-live="polite">
          <div>Product HTML<b data-rejected={plan.rejected}>{plan.rejected?'Blocked':ms(plan.product)}</b></div>
          <div>Location wait<b>{ms(plan.wait)}</b></div>
          <div>{plan.rejected?'Error view':'Delivery UI'}<b>{ms(plan.end)}</b></div>
          <div>Catalog origin<b>{plan.originReads}</b></div>
        </div>
        <Graph plan={plan} at={at} selected={node.id} select={id=>setFocus(id===focus?null:id)}/>
        <div className="loc-player">
          <button onClick={toggle}>{playing?'Ⅱ Pause':'▶ Play'}</button>
          <input type="range" aria-label="Model time" aria-valuetext={ms(at)} value={at} min="0" max={plan.end} onChange={e=>{setPlaying(false);setTime(Number(e.target.value))}}/>
          <output>{ms(at)}</output>
          <a href="#live">Run live ↓</a>
        </div>
        <div className="loc-explainer">
          <strong>{plan.message}</strong>
          <details key={String(focus)+JSON.stringify(options)} open={focus!==null}>
            <summary>{node.name} · {ms(node.start)} → {ms(node.end)}</summary>
            <p>{node.description}</p>
            <p>Requires · {node.parents.map(id=>plan.nodes[id].name).join(' + ')||'Incoming request'}</p>
          </details>
        </div>
      </div>
      <Inputs options={options} change={change} plan={plan}/>
    </div>
    <Live options={options}/>
    <Comparison options={options} choose={strategy=>{
      change({strategy})
      document.querySelector('.loc-strategies button:nth-child('+(Object.keys(strategies).indexOf(strategy)+1)+')').focus()
      document.querySelector('.loc-strategies').scrollIntoView({block:'start'})
    }}/>
  </>
}
