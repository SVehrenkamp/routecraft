'use client'
import { useState } from 'react'
import { cacheDraftKey,contract,examples,explainCache,hints,objectives,replay,solution,starter } from '../../../../lib/forge/cache-exercise.mjs'
import { ExerciseNav } from '../exercise-nav'
import { SingleEditor,useSingleDraft } from '../single-editor'
import Verify from './verify'

function status(row,run){
 if(row.privateIssue)return row.expected.Visitor===row.actual.Visitor?'Stale location':'Private data leak'
 if(row.catalogIssue)return 'Wrong product data'
 if(run.privateParts.length)return 'Private data stored'
 return row.outcome==='Bypass'?'Cache bypassed':'Correct response'
}

function Trace({plan,run,index,choose,memberFirst,swap}){
 const row=run.rows[index]
 const unsafe=row.differences.length>0||run.privateParts.length>0
 return <div className="fc-trace">
  <div className="fg-row">
   <div><span className="eyebrow">SIMULATION · 8 REQUESTS</span><h2>Shopper replay</h2></div>
   <select aria-label="First shopper" value={memberFirst?'member':'guest'} onChange={e=>swap(e.target.value==='member')}>
    <option value="guest">Guest first</option><option value="member">Member first</option>
   </select>
  </div>
  <div className="fc-steps" role="group" aria-label="Inspect a request">
   {run.rows.map((item,i)=><button key={i} aria-pressed={i===index}
    aria-label={'Request '+(i+1)+' · '+item.label+' · '+status(item,run)}
    title={item.label+' · '+status(item,run)} data-wrong={item.differences.length>0} onClick={()=>choose(i)}>
     {i+1}<i>{item.differences.length?'!':'✓'}</i>
   </button>)}
  </div>
  <div className="fc-inspect" key={index}>
   <div className="fg-row">
    <div><strong>#{index+1} · {row.label}</strong><small>{row.sku} / {row.market}</small></div>
    <b data-unsafe={unsafe}>{status(row,run)}</b>
   </div>
   <table>
    <thead><tr><th>Field</th><th>This request</th><th>Rendered</th></tr></thead>
    <tbody>{Object.keys(row.expected).map(field=>
     <tr key={field} data-wrong={row.differences.includes(field)}>
      <th scope="row">{field}</th><td>{row.expected[field]}</td>
      <td>{row.differences.includes(field)&&<b>≠ </b>}{row.actual[field]}</td>
     </tr>
    )}</tbody>
   </table>
   <div className="fc-cache">
    <img src="/routecraft/cache.svg" width="76" height="42" alt=""/>
    <div>
     <strong>{row.outcome==='Hit'?'Hit · reused request #'+row.owner:row.outcome==='Miss'?'Miss · new catalog read':'Bypass · private read'}</strong>
     {plan.key?<><code>Key · {row.key}</code>
      <span>Stored · {plan.fields.map(field=><b key={field} data-unsafe={field!=='product'}>{field} </b>)}</span></>:
      <span>Nothing stored across requests</span>}
    </div>
   </div>
   {row.outcome==='Hit'&&<button className="fc-origin" onClick={()=>choose(row.owner-1)}>Inspect original request #{row.owner} →</button>}
  </div>
  <div className="fc-summary">
   <div><strong>{run.reads} / 8</strong><span>Origin reads</span></div>
   <div><strong data-unsafe={run.wrong>0}>{run.wrong} / 8</strong><span>Wrong responses</span></div>
   <div><strong data-unsafe={run.privateParts.length>0}>{run.privateParts.length}</strong><span>Private fields / entry</span></div>
  </div>
  <div className="fc-path">
   {run.privateParts.length?'Private data in shared cache · '+run.privateParts.join(', '):
    plan.key?'Request only · visitor, preferred store and delivery':'All fields stay request-specific.'}
  </div>
 </div>
}

export default function CacheLab({initial,products}){
 const workspace=useSingleDraft(initial,'cache',starter,cacheDraftKey)
 const {result,draft,paused,issue,hint,setHint,replace,jump}=workspace
 const [memberFirst,setMemberFirst]=useState(false)
 const [index,choose]=useState(1)
 const plan=result.plan
 const run=replay(plan,products,memberFirst)
 const count=run.checks.filter(Boolean).length
 function load(source,visit){
  replace(source)
  choose(visit)
 }
 return <div className="forge fc">
  <ExerciseNav active="cache"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 03</span>
    <h1>Fix the cache leak</h1>
    <p>Reuse public product data across shoppers. Keep visitor identity and delivery private.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{hints[hint-1]}</p>
   {hint<3?<button onClick={()=>setHint(hint+1)}>Next hint →</button>:
    <button disabled={draft===null} onClick={()=>load(solution,1)}>Load solution</button>}
  </div>}
  <div className="fg-workspace">
   <SingleEditor workspace={workspace} contract={contract} reason={explainCache(run,plan)}/>
   <div className="fg-side">
    {paused&&<div className="fg-stale" role="status">{issue?'Last valid replay · fix page.tsx to update':'Checking edits…'}</div>}
    <Trace plan={plan} run={run} index={index} choose={choose} memberFirst={memberFirst} swap={value=>{setMemberFirst(value);choose(1)}}/>
   </div>
  </div>
  <div className="fg-goals">
   <div className="fg-row"><h2>Objectives</h2>
    <strong role="status">{paused?'Checks paused':count===3?'✦ Cache isolated · 3 / 3':count+' / 3 completed'}</strong>
   </div>
   <div>{objectives.map((text,i)=>
    <button key={text} disabled={paused} data-pass={!paused&&run.checks[i]} onClick={()=>jump(plan.lines[i])}>
     <i>{paused?'–':run.checks[i]?'✓':i+1}</i>{text}<small>Ln {plan.lines[i]}</small>
    </button>
   )}</div>
  </div>
  <div className="fc-examples">
   <h2>Test another policy</h2>
   <p>Replace the draft with an example. Undo in the editor to restore it.</p>
   <div>{examples.map(([name,source],i)=><button key={name} disabled={!draft} onClick={()=>load(source,[1,2,1,5][i])}>{name}</button>)}</div>
  </div>
  <Verify/>
  <details><summary>What this exercise models</summary>
   <p>ProductPage is a Server Component receiving validated SKU and market props. Edit the key and callback in page.tsx. The read-only store.tsx tab describes the helpers. The local parser accepts the starter’s TSX structure, an array of key dimensions or null to bypass caching, and a callback returning product with optional visitor and store fields. JSX prop order matters. Unsupported edits pause analysis.</p>
   <p>Every edit replays a fresh sequence. Select a numbered visit to inspect it. An exclamation mark means the rendered fields differ. Correct output can still hide private data in a shared entry. The three distinct public variants require three origin reads. This replay models reuse before expiry. The visitor and location are resolved on every visit.</p>
   <p>The SDD cookie overrides the preferred store for delivery. An expired session falls back to the preferred store. A visitor ID is an attribution hint. The account controls member identity. Missing visitor IDs are generated for that request.</p>
   <p><code>shared</code> is a teaching helper. The real inspector uses a public fetch URL containing SKU and market with force-cache, a revalidation interval and a tag. It reads cookies inside the request and uses no-store for delivery. A tag groups entries for invalidation. It does not partition variants.</p>
   <p>The rendered page stays private. If a single API mixes product data and personal details, bypass the shared cache for that response. Cache a public projection only when the source contract makes every field safe. Store-specific offers may need different treatment.</p>
   <p>Only synthetic examples belong here. Drafts are saved locally and never executed. This practice stays separate from mission credit.</p>
  </details>
  <nav><a href="/migration/cache">Explore the cache inspector →</a><a href="/migration/navigation">Test store changes →</a></nav>
 </div>
}
