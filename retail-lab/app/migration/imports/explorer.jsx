'use client'
import { useEffect,useState } from 'react'
import { baseline,compareChunks,options,target,variant,variants } from '../../../lib/migration/imports.mjs'
import { measureVariant } from '../../../lib/migration/import-metrics.mjs'
import Graph from './graph'

const count=n=>n.toLocaleString('en-US')
const size=n=>Number.isFinite(n)?(n>=1024?(n/1024).toFixed(2)+' KiB':n+' B'):'—'
const delta=n=>n===0?'No change':(n>0?'+':'−')+size(Math.abs(n))
function label(id){
 const {registry,query,context}=options(id)
 return [registry?'Registry':'Picker',query?'Query':'',context?'Context':''].filter(Boolean).join(' + ')
}

function Metrics({selected,left,right,pin}){
 const rows=[['decoded','Decoded JS'],['encoded','Encoded JS'],['rsc','Inline RSC scripts'],['requests','Mount re-reads']]
 return <div className="ig-metrics" aria-live="polite">
  {rows.map(([key,text])=>{
   const diff=right&&left?right[key]-left[key]:null
   return <div key={key}>
    <small>{text}</small>
    <strong>{key==='requests'?right?.requests??'—':size(right?.[key])}</strong>
    <span className={diff<0?'less':diff>0?'more':''}>{selected===pin?'Baseline':diff===null?'—':
     key==='requests'?(diff===0?'No change':Math.abs(diff)+(diff<0?' removed':' added')):delta(diff)}</span>
   </div>
  })}
 </div>
}

function Files({left,right}){
 const rows=compareChunks(left.scripts,right.scripts)
 const shared=rows.filter(row=>row.group==='Shared').reduce((n,r)=>n+r.bytes,0)
 return <details className="ig-files">
  <summary>Compare JS files · {size(shared)} shared</summary>
  <p>Matching paths are counted once in this file list. The change includes compiler and chunk layout effects. It cannot assign exact bytes to an individual source file.</p>
  {rows.map(row=><div className="ig-file" key={row.path}>
   <span>{row.group}</span><code>{row.path.split('/').at(-1)}</code><b>{count(row.bytes)} B</b>
  </div>)}
  <p>Selected document · {size(right.html)} decoded HTML including the inline scripts. External script transfer reported on this visit · {size(right.transfer)} including header estimates. A browser cache hit can report zero transfer.</p>
 </details>
}

function Edits({results,selected,toggle}){
 const flags=options(selected),base=results[selected]
 const names={
  registry:flags.registry?'Move registry to server':'Move registry to client',
  query:flags.query?'Remove React Query':'Add React Query',
  context:flags.context?'Remove ProductContext':'Add ProductContext'
 }
 return <div className="ig-table">
  <h2>Change one thing</h2>
  <p>Each option compares two measured routes. Select an edit to apply it to the current graph.</p>
  <div className="ig-edits">{Object.entries(names).map(([key,text])=>{
   const next=results[variant({...flags,[key]:!flags[key]})]
   return <button key={key} onClick={()=>toggle(key)}>
    <strong>{text} →</strong>
    {[['decoded','Decoded JS'],['rsc','Inline RSC scripts']].map(([metric,label])=>{
     const diff=next?.[metric]-base?.[metric]
     return <span key={metric}>{label}<b className={diff<0?'less':diff>0?'more':''}>{Number.isFinite(diff)?delta(diff):'—'}</b></span>
    })}
   </button>
  })}</div>
 </div>
}

function Matrix({results,selected,choose,pin}){
 return <div className="ig-table">
  <h2>Compare all eight routes</h2>
  <p>Choose a row to load its graph. The bar shows decoded JS relative to the largest route in this capture.</p>
  <div className="ig-scroll" tabIndex={0} role="region" aria-label="All boundary comparisons">
   <table><thead><tr>{['Route variant','Decoded JS','Encoded JS','RSC scripts','Re-reads','vs baseline'].map(name=><th key={name}>{name}</th>)}</tr></thead>
    <tbody>{variants.map(id=>{
     const row=results[id]
     const max=Math.max(...Object.values(results).map(sample=>sample.decoded||0))
     return <tr key={id} className={selected===id?'selected':''}>
      <td><button aria-pressed={selected===id} onClick={()=>choose(id)}>{label(id)}</button></td>
      <td>{row?.error?'Failed':size(row?.decoded)}{row?.decoded&&<i style={{width:100*row.decoded/max+'%'}}/>}</td>
      <td>{size(row?.encoded)}</td><td>{size(row?.rsc)}</td><td>{row?.requests??'—'}</td>
      <td>{id===pin?'Baseline':row?.decoded&&results[pin]?.decoded?delta(row.decoded-results[pin].decoded):'—'}</td>
     </tr>
    })}</tbody>
   </table>
  </div>
 </div>
}

export default function Explorer({initial,graphs,sources,development}){
 const [selected,setSelected]=useState(initial),[pin,setPin]=useState(baseline)
 const [focus,setFocus]=useState('registry')
 const [results,setResults]=useState({}),[attempt,setAttempt]=useState(0)
 const flags=options(selected),graph=graphs[selected]
 const left=results[pin],right=results[selected]
 const measured=Object.values(results).filter(row=>!row.error).length
 const failed=Object.entries(results).filter(([,row])=>row.error)
 const running=Object.keys(results).length<variants.length
 useEffect(()=>{
  const controller=new AbortController()
  const queue=[baseline,target,...variants.filter(id=>id!==baseline&&id!==target)]
  async function run(){
   while(queue.length&&!controller.signal.aborted){
    const id=queue.shift()
    let row
    try{row=await measureVariant(id,controller.signal)}
    catch(error){row={error:error.message}}
    if(!controller.signal.aborted)setResults(prev=>({...prev,[id]:row}))
   }
  }
  run()
  run()
  return ()=>controller.abort()
 },[attempt])
 function choose(id){
  setSelected(id)
  setFocus('registry')
 }
 function toggle(key){
  choose(variant({...flags,[key]:!flags[key]}))
 }
 const clientCount=Object.values(graph).filter(node=>node.realm!=='server').length
 const boundary=Object.values(graph).find(node=>node.entry)
 const projected=!flags.registry&&!flags.query&&!flags.context
 const learned=flags.query?'The server dehydrates a full product query. A browser observer refreshes it on mount.'+
  (!flags.registry?' Only the purchase slot observes that refresh. Server-rendered price and copy can diverge if the product changes.':''):
  flags.context?'The observer is gone. ProductContext still receives the full model for a consumer that needs only SKU and sizes.':
   flags.registry?'The query and context are gone. The client registry still imports the read-only product blocks.':'The server renders product blocks. Only the size selector needs client code and receives SKU and sizes.'
 return <>
  <div className="ig-title">
   <div><span className="eyebrow">THE CROSSING / BUNDLE LAB</span><h1>Client import graph</h1>
    <p>Move the client boundary and measure what ships with the Atlas Jacket.</p></div>
   <button onClick={()=>{setResults({});setAttempt(n=>n+1)}} disabled={running}>{running?'Measuring '+measured+'/8':'↻ Measure again'}</button>
  </div>
  {development&&<p className="ig-warning">Development build · tooling adds JavaScript. Compare production sizes with npm run build and npm run start:production.</p>}
  <div className="ig-controls">
   <div role="group" aria-label="Client boundary">
    <small>Client boundary</small>
    <div className="ig-split">{['Block registry','Size picker'].map((text,i)=><button key={text} aria-pressed={flags.registry===(i===0)}
     onClick={()=>choose(variant({...flags,registry:i===0}))}>{text}</button>)}</div>
   </div>
   {['query','context'].map(key=><button className="ig-toggle" role="switch" aria-checked={flags[key]} key={key} onClick={()=>toggle(key)}>
    <i aria-hidden="true"/>{key==='query'?'React Query':'ProductContext'}
   </button>)}
   <button className="gold-button" onClick={()=>choose(selected===target?baseline:target)}>{selected===target?'Restore full stack':'Keep picker only'} <span aria-hidden="true">→</span></button>
  </div>
  {failed.length>0&&<p role="alert" className="ig-warning">{failed.length} capture(s) failed. {failed[0][1].error} Check the fixture server and measure again.</p>}
  <div className="ig-comparator">
   <span>Baseline <b>{label(pin)}</b></span>
   <button disabled={selected===pin} onClick={()=>setPin(selected)}>Pin selected as baseline</button>
   <a target="_blank" rel="noreferrer" href={'/boundary/'+selected}>Open selected route ↗</a>
  </div>
  <Metrics selected={selected} pin={pin} left={left?.decoded?left:null} right={right?.decoded?right:null}/>
  <Graph graph={graph} sources={sources} focus={focus} setFocus={setFocus}/>
  <div className="ig-lesson" role="status">
   <strong>{clientCount} client-reachable {clientCount===1?'node':'nodes'} · {projected?'SKU + sizes':flags.query?'Dehydrated query':'Full model'}</strong>
   <p>{learned}</p>
   <code>Server → {boundary.path}</code>
  </div>
  <Edits results={results} selected={selected} toggle={toggle}/>
  <Matrix results={results} selected={selected} pin={pin} choose={choose}/>
  {left?.decoded&&right?.decoded&&<Files left={left} right={right}/>}
  <details className="ig-files">
   <summary>What the graph and measurements include</summary>
   <p>Eight separately compiled App Router routes share the same build, product, size control and catalog. These are controlled migration steps. The <a href="/legacy/atlas">Pages baseline</a> uses a different runtime. Each fixture loads in a separate same-origin frame, changes a size and resets it. Switching controls reuses the measurements.</p>
   <p>Arrows follow static imports in the exercise sources. The gold edge enters the client graph. React, framework internals and package submodules are omitted. Server-rendered content passed into a client slot is distinct from an imported component. Client components can still produce server HTML.</p>
   <p>Decoded JS sums the uncompressed bodies of external Next.js scripts observed through the interaction. Encoded JS uses their encoded body sizes before decompression. Both include shared runtime code and cached resources. These figures do not measure CPU, execution or cold network transfer.</p>
   <p>Inline RSC scripts count UTF-8 bytes of inline script text containing the Next.js Flight queue. This proxy includes wrappers and is part of the HTML, separate from external JS. Re-reads count browser requests to the public product snapshot endpoint. This fixture forces one on mount with React Query. Other freshness policies can behave differently.</p>
  </details>
 </>
}
