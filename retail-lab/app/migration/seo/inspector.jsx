'use client'
import { useEffect,useState } from 'react'
import { cases,profiles,metadataDelay } from '../../../lib/migration/seo.mjs'
import { inspectPair } from '../../../lib/migration/inspect-browser.mjs'

const stages=['Initial HTML','Streamed content','Hydrated DOM']
const labels={title:'Title',canonical:'Canonical',robots:'Robots',heading:'H1',message:'Fallback',price:'Price',size:'Sizes',delivery:'Delivery'}
const name=lane=>lane.router==='pages'?'Pages Router':'App Router'
const bytes=n=>n.toLocaleString('en-US')+' B'
const first=(lane,key)=>lane.steps.find(step=>step.rows[key].length)

function finding([pages,app],scenario){
 const title=first(app,'title'),heading=first(app,'heading')
 if(scenario==='missing'){
  if(!heading&&app.dom.rows?.heading.length)return ['The missing heading appears after JavaScript runs.',
   'Pages returned '+pages.status+' and App returned '+app.status+'. Check the robots tag in the initial head, then compare the fallback text with the hydrated H1.']
  return ['Check the missing-product response.','Compare the HTTP status, robots directive and fallback in each view.']
 }
 if(scenario==='delivery'){
  const pending=app.steps[0].rows.delivery.some(item=>item.value==='pending')
  return pending?['The product arrived while delivery was pending.',
   'Pages waited for both reads. Follow the App Router delivery row into the full stream. A hidden result can coexist with the fallback until the browser reveals it.']:
   ['Inspect the delivery boundary.','The first App Router read did not contain a pending state. Check for buffering or a crawler that waits for the full page.']
 }
 if(title&&heading&&app.steps.indexOf(title)>app.steps.indexOf(heading))return [
  'The heading arrived before the title.',
  'App Router H1 at '+heading.at+' ms, title at '+title.at+' ms. First Pages Router read at '+pages.steps[0].at+' ms. Try Twitterbot and check the head again.'
 ]
 if([pages,app].every(lane=>lane.steps[0].rows.title.some(item=>item.position==='head')))return [
  'Both first reads contain a title in the head.',
  scenario==='metadata'?'The '+metadataDelay+' ms delay applies to both renderers. Compare the browser profile to see whether the heading can arrive sooner.':
   'The product and metadata share a loader in App Router. Try slow metadata to separate their arrival times.'
 ]
 return ['Check where the title first appears.','Read boundaries vary. Inspect the returned tags and compare the completed stream before drawing a conclusion.']
}

function Signal({step,field}){
 const entries=step.rows?.[field]
 if(!entries)return <span className="seo-muted">Unavailable</span>
 if(!entries.length)return <span className="seo-muted">Absent</span>
 return entries.map(({value,position},i)=><span key={i} className="seo-entry">
  <span>{value||'(empty)'}</span>
  {(['title','canonical','robots'].includes(field)||position==='hidden')&&<small className={'seo-'+position}>{position}</small>}
 </span>)
}

function Comparison({lanes,stage}){
 const [open,setOpen]=useState(''),[selected,setSelected]=useState({})
 const current=lanes.map(lane=>stage===2?lane.dom:stage===0?lane.steps[0]:lane.steps[selected[lane.router]??lane.steps.length-1])
 const duration=Math.max(1,...lanes.map(lane=>lane.steps.at(-1).at))
 const fields=Object.keys(labels).filter(field=>['title','canonical','robots','heading'].includes(field)||
  lanes.some(lane=>first(lane,field)||lane.dom.rows?.[field].length))
 return <div className="seo-compare">
  <div className="seo-grid seo-top">
   <span className="seo-kicker">Response</span>
   {lanes.map((lane,i)=>{
    const step=current[i]
    return <div className={'seo-lane '+lane.router} key={lane.router}>
     <div className="seo-name"><h2>{name(lane)}</h2><code className={lane.status===200?'ok':'miss'}>HTTP {lane.status}</code></div>
     {stage===2?<div className="seo-proof">
      {step.error?<span>{step.error}</span>:<>
       <span>{step.proof}</span>
       <div><code>document.title</code> {step.documentTitle||'(empty)'}</div>
      </>}
     </div>:<>
      <div className="seo-meter" aria-hidden="true">
       <i style={{width:100*step.at/duration+'%'}}/>
       {lane.steps.map((read,index)=><b key={index} className={index>lane.steps.indexOf(step)?'later':''} style={{left:100*read.at/duration+'%'}}/>)}
      </div>
      <div className="seo-metrics"><b>{step.at} ms</b> · {bytes(lane.steps.slice(0,lane.steps.indexOf(step)+1).reduce((n,s)=>n+s.bytes,0))} · Read {lane.steps.indexOf(step)+1}/{lane.steps.length}</div>
      {stage===1&&<label className="seo-pick">Through read
       <select aria-label={name(lane)+' through read'} value={lane.steps.indexOf(step)}
        onChange={e=>setSelected({...selected,[lane.router]:Number(e.target.value)})}>
        {lane.steps.map((read,j)=><option key={j} value={j}>#{j+1} · {read.at} ms</option>)}
       </select>
      </label>}
     </>}
    </div>
   })}
  </div>
  {fields.map(field=>{
   const signature=step=>JSON.stringify(step.rows?.[field].map(({position,value})=>[position,value]))
   const differs=signature(current[0])!==signature(current[1])
   return <div key={field} className={'seo-line'+(differs?' differs':'')}>
    <button className="seo-grid" aria-expanded={open===field} onClick={()=>setOpen(open===field?'':field)}>
     <span className="seo-label"><span aria-hidden="true">{open===field?'−':'+'}</span> {labels[field]}{differs&&<small>Differs</small>}</span>
     {lanes.map((lane,i)=><span key={lane.router}><span className="seo-sr">{name(lane)} </span><Signal step={current[i]} field={field}/></span>)}
    </button>
    {open===field&&<div className="seo-grid seo-extract">
     <span className="seo-kicker">Parsed tags</span>
     {lanes.map((lane,i)=>{
      const seen=first(lane,field)
      return <div key={lane.router}><small>{name(lane)} · {seen?'First detected at '+seen.at+' ms':'Absent from HTML'}</small>
       <pre>{current[i].rows?.[field].map(item=>item.markup).join('\n')||'No element at this stage'}</pre></div>
     })}
    </div>}
   </div>
  })}
 </div>
}

function Source({lane}){
 const [read,setRead]=useState(-1)
 const {payload,reads}=lane
 return <article>
  <h3>{name(lane)}</h3>
  <a href={lane.path} target="_blank" rel="noreferrer">{lane.path.split('?')[0]} ↗</a>
  <pre>{'User-Agent: '+lane.ua+'\n\nHTTP '+lane.status+'\n'+Object.entries(lane.headers).map(entry=>entry.join(': ')).join('\n')}</pre>
  <b>{payload.kind} · {bytes(payload.bytes)}</b>
  <p>{payload.matches.length?'Text inside scripts includes “'+payload.matches.join('”, “')+'”.':'No tracked product strings found in framework data.'} Script text alone does not produce a heading.</p>
  <label>Raw HTML
   <select aria-label={name(lane)+' raw HTML'} value={read} onChange={e=>setRead(Number(e.target.value))}>
    <option value="-1">Entire response</option>
    {reads.map((item,i)=><option key={i} value={i}>Read #{i+1} · {item.at} ms · {bytes(item.bytes)}</option>)}
   </select>
  </label>
  <pre tabIndex={0}>{read===-1?reads.map(item=>item.text).join(''):reads[read].text}</pre>
 </article>
}

export default function Inspector(){
 const [scenario,setScenario]=useState('metadata'),[profile,setProfile]=useState('browser')
 const [attempt,setAttempt]=useState(0),[stage,setStage]=useState(0)
 const [result,setResult]=useState(null)
 useEffect(()=>{
  const controller=new AbortController()
  inspectPair(scenario,profile,controller.signal).then(lanes=>{
   if(!controller.signal.aborted)setResult({lanes})
  }).catch(error=>{
   if(!controller.signal.aborted){setResult({error:error.message});controller.abort()}
  })
  return ()=>controller.abort()
 },[scenario,profile,attempt])
 function reset(){
  setResult(null)
  setAttempt(n=>n+1)
 }
 const lanes=result?.lanes
 const [title,detail]=lanes?finding(lanes,scenario):[]
 return <>
  <div className="seo-controls">
   <label>Product scenario<select value={scenario} onChange={e=>{setScenario(e.target.value);reset()}}>
    {Object.entries(cases).map(([key,label])=><option key={key} value={key}>{label}</option>)}
   </select></label>
   <label>Simulated user agent<select value={profile} onChange={e=>{setProfile(e.target.value);reset()}}>
    {Object.entries(profiles).map(([key,item])=><option key={key} value={key}>{item.label}</option>)}
   </select></label>
   <button className="gold-button" onClick={reset} disabled={!result}><span aria-hidden="true">↻</span>{!result?'Capturing…':'Capture again'}</button>
  </div>
  <div className="seo-summary" role="status">
   <span className="seo-spark" aria-hidden="true">✦</span>
   <div><strong>{result?.error?'Capture unavailable':title||'Reading both documents…'}</strong>
    <p>{result?.error||detail||'Collecting HTML reads and checking the interactive browser views.'}</p></div>
  </div>
  <div className="seo-stages" role="group" aria-label="Response stage">
   {stages.map((label,index)=><button key={label} aria-pressed={stage===index} onClick={()=>setStage(index)}>
    <span aria-hidden="true">0{index+1}</span>{label}
   </button>)}
  </div>
  <p className="seo-caption">{[
   'First nonempty read at the local server. Expand a row to inspect tags and first detection time.',
   'Cumulative HTML without running scripts. Step through each renderer’s reads to find later tags and hidden content.',
   'Separate live browser visits with JavaScript and current lab cookies. HTTP badges refer to the original profile requests. This is not a crawler render.'
  ][stage]}</p>
  {lanes&&<>
   <Comparison lanes={lanes} stage={stage}/>
   <details className="seo-source">
    <summary>Inspect headers, serialized data & raw HTML</summary>
    <div>{lanes.map(lane=><Source key={lane.router} lane={lane}/>)}</div>
   </details>
  </>}
  <details className="seo-source">
   <summary>How to interpret this capture</summary>
   <p>Both local document requests use the selected User-Agent with no cookies. The browser profile is also synthetic. These requests measure how this Next.js build responds to a header. They cannot establish crawl, indexing or ranking behavior.</p>
   <p>Times start at each local fetch. Dots mark decoded body reads on a shared time scale. Reads can split a tag or combine server flushes. A read time is neither paint nor a hydration measurement. Sizes exclude transfer compression.</p>
   <p>The inspector parses each HTML prefix without executing scripts. “Hidden” marks an ancestor with the hidden attribute. A parsed element alone cannot prove visibility. Hydrated views come from fresh browser navigations and verify a size change or a client commit on the missing page.</p>
   <p>Slow metadata adds {metadataDelay} ms after the catalog read in getInitialProps and generateMetadata. Slow delivery uses the timeline’s independent contract. Use production mode for repeatable results.</p>
  </details>
 </>
}
