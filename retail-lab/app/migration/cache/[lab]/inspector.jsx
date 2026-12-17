'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useVisit } from '../layout'
import { useEffect,useState,useTransition } from 'react'
import { compareKey,profiles } from '../../../../lib/migration/cache-policy.mjs'

const short=value=>value?.replace('store-','')||'none'
const stamp=sample=>'#'+sample.number+' ('+sample.market+', '+sample.persona+', '+short(sample.store)+', $'+sample.price+')'
const choices={
 account:['Persona',{guest:'Anonymous','member-a':'Member A','member-b':'Member B'}],
 visitor:['Visitor ID',{missing:'Missing',keep:'Keep existing',rotate:'Generate new'}],
 preferred:['Preferred store',{none:'No cookie','store-north':'North','store-south':'South'}],
 sdd:['Session SDD store',{none:'No cookie','store-west':'West','store-east':'East'}],
 market:['Public market',{north:'North',south:'South'}],
 mode:['Page contract',{split:'Public + private',mixed:'Mixed response'}]
}

function RequestForm({current,busy,apply}){
 const [draft,setDraft]=useState(current.selection)
 return <form className="ci-settings" onSubmit={event=>{event.preventDefault();apply(draft)}}>
  <span className="eyebrow">NEXT REQUEST</span>
  <h2>Change the shopper</h2>
  <div className="ci-presets">
   {Object.entries({guest:'Guest · West',member:'Member · East',empty:'No hints'}).map(([key,label])=>
    <button type="button" key={key} disabled={busy} onClick={()=>setDraft({...draft,...profiles[key]})}>{label}</button>)}
  </div>
  <div className="ci-fields">
   {Object.entries(choices).map(([key,[label,options]])=><label key={key}>{label}
    <select value={draft[key]} disabled={busy} onChange={e=>setDraft({...draft,[key]:e.target.value})}>
     {Object.entries(options).map(([value,text])=><option value={value} key={value}>{text}</option>)}
    </select>
   </label>)}
  </div>
  <p>{draft.mode==='split'?'Cache public configuration by SKU and market. Check delivery for this request.':'Resolve delivery first. The page API includes the selected store, so the entire read stays private.'}</p>
  <button className="gold-button" disabled={busy}>Apply & refresh <span aria-hidden="true">→</span></button>
 </form>
}

function Layers({current:c,origin,expired}){
 const [active,setActive]=useState('Data Cache')
 const mixed=c.mode==='mixed'
 const rows=[
  ['Router Cache','Browser','View r'+c.revision,'The browser keeps the current view until new UI arrives. Publishing and expiring a tag use a Route Handler. Refresh route requests a new server render while retaining this inspector’s client state.'],
  ['CDN','Policy','Bypass','The rendered output includes shopper-specific delivery. Keep both HTML and RSC responses private. This local lab has no CDN. This row describes the required policy.'],
  ['Full Route Cache','HTML + RSC','Dynamic','The Server Component reads request cookies. With Cache Components off, this route renders per request. The separate public fetch can still use the Data Cache.'],
  ['Request memoization','React.cache',c.memoized?'2 → 1':'2 → 2','The hero and buy panel call the same cached loader with the same arguments. '+(c.memoized?'Both received the identical object in this render.':'Their results differed.')+' The next render gets a new request context.'],
  ['Data Cache','Next.js',mixed?'Bypass':expired?'Expired':c.outcome,
   mixed?'The mixed document includes a session-specific delivery result. Its POST uses no-store. A previously cached public entry is independent and may still exist.':
   'The public fetch uses force-cache with a 300 s revalidation interval. The URL contains the lab namespace, atlas and '+c.market+'. The tag groups entries for invalidation. No account, visitor or store cookie enters the public key.'],
  ['Delivery',c.locationReads+' private read'+(c.locationReads===1?'':'s'),short(c.store), 'The resolver runs with no-store. Preferred store · '+short(c.preferred)+'. Session hint · '+short(c.selection.sdd)+'. Result · '+c.source+'. Visitor source · '+c.visitor+'. Attribution grants no permissions.'],
  ['Catalog origin','Fixture','r'+origin,'The source currently reports revision '+origin+'. This render used catalog read #'+c.read+'. The fixture recorded '+c.delta+' new catalog reads during this render. Diagnostic and location requests are counted separately.']
 ]
 const selected=rows.find(row=>row[0]===active)
 return <div className="ci-flow">
  <div className="ci-flow-head"><h2>Cache layers</h2><code>{c.elapsed} ms · loader</code></div>
  <div className="ci-path" key={c.id}>
   {rows.map(([name,scope,state],i)=><button key={name} aria-pressed={name===active} onClick={()=>setActive(name)}
    className={'ci-row '+(state==='Hit'?'hit':state==='Miss'||state==='Expired'?'miss':'')} style={{'--step':i}}>
    <i aria-hidden="true"/><span>{name}</span><small>{scope}</small><b>{state}</b>
   </button>)}
  </div>
  <div className="ci-explain" aria-live="polite"><strong>{active}</strong> · {selected[3]}
   {active==='Data Cache'&&<code>{mixed?'POST · no-store · includes delivery':'GET · atlas / '+c.market+' · public only'}</code>}
  </div>
 </div>
}

function KeyTest({samples}){
 const [policy,setPolicy]=useState('mixed')
 const {unsafe,conflict}=compareKey(samples,policy)
 const current=samples.at(-1)
 const mixed=policy==='mixed'
 return <div className="ci-key">
  <div><span className="eyebrow">SIMULATION · NO CACHE WRITES</span><h2>Would this key collide?</h2>
   <label>Response and proposed shared key
    <select value={policy} onChange={e=>setPolicy(e.target.value)}>
     <option value="mixed">Mixed response · SKU + market</option>
     <option value="sku">Public product · SKU only</option>
     <option value="safe">Public product · SKU + market</option>
    </select>
   </label>
  </div>
  <div className={unsafe?'ci-risk':'ci-ok'} role="status">
   <code>atlas{policy!=='sku'?' / '+current.market:''}</code>
   <h3>{conflict?'Collision found':unsafe?'Unsafe key':'Safe for this public fixture'}</h3>
   <p>{conflict?
    'This key would combine '+stamp(conflict)+' with '+stamp(current)+'. '+(mixed?'A shopper could receive another session’s delivery choice.':'A different market can have a different public price.'):
    mixed?'Change the session store within this market. Caching the whole page by market can cross shopper boundaries.':
    unsafe?'Change the market to see which price a SKU-only key would reuse.':
    'Public facts here vary by market. Delivery stays outside this entry. Adding a visitor ID would fragment reuse without making a mixed response safe.'}</p>
  </div>
 </div>
}

function History({samples}){
 return <div className="ci-history"><h2>Render history</h2>
  <p>Last 12 renders in this view. A hit means the public document returned with no new catalog read. Counts are per market. Run requests one at a time.</p>
  <div className="ci-scroll" tabIndex={0} role="region" aria-label="Render history">
   <table><thead><tr>{['Render','Shopper','Visitor source','Store','Market','Contract','Data Cache','Catalog reads','Location reads','View / origin'].map(label=><th key={label}>{label}</th>)}</tr></thead>
   <tbody>{[...samples].reverse().map(s=><tr key={s.id}>
    <td>#{s.number}</td><td>{s.persona}</td><td>{s.visitor}</td><td>{short(s.store)}</td><td>{s.market}</td>
    <td>{s.mode}</td><td>{s.outcome}</td><td>{s.delta}</td><td>{s.locationReads}</td><td>r{s.revision} / r{s.origin}</td>
   </tr>)}</tbody></table>
  </div>
 </div>
}

export default function Inspector({lab,current:c}){
 const router=useRouter()
 const marker=useVisit()
 const [returned,setReturned]=useState(null)
 useEffect(()=>{
  if(marker.current?.lab===lab){
   setReturned({id:c.id,previous:marker.current.id})
   marker.current=null
  }
 },[marker,lab,c.id])
 const [pending,startTransition]=useTransition()
 const [samples,setSamples]=useState([{...c,number:1}])
 const [event,setEvent]=useState(null)
 const [error,setError]=useState('')
 const [posting,setPosting]=useState(false)
 const busy=posting||pending
 useEffect(()=>{
  setSamples(list=>list.at(-1).id===c.id?list:[...list.slice(-11),{...c,number:list.at(-1).number+1}])
 },[c])
 const last=event?.id===c.id?event:null
 const origin=last?.revision??c.origin
 const stale=c.revision!==origin
 const expired=last?.expired
 function refresh(){
  setError('')
  startTransition(()=>router.refresh())
 }
 async function send(action,selection){
  setPosting(true)
  setError('')
  try{
   const response=await fetch('/migration/cache/'+lab+'/control',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({action,market:c.market,selection}),signal:AbortSignal.timeout(8000)})
   const data=await response.json()
   if(!response.ok)throw Error(data.error)
   if(action==='apply')refresh()
   else setEvent({id:c.id,revision:data.revision,expired:action==='expire'||expired})
  }catch(err){setError(err.message||'Could not reach the fixture. Start a new run.')}
  finally{setPosting(false)}
 }
 let hint='Refresh the route to test reuse, then apply a different shopper in the same market.'
 if(c.outcome==='Hit')hint='The Data Cache served the public document. Delivery was resolved again. Publish a revision to test freshness.'
 if(c.mode==='mixed')hint='This response includes delivery. Refresh again and watch the catalog read count increase.'
 if(stale)hint=c.mode==='mixed'?'The origin changed. Refresh to request the private document again.':
  'The open view is older than the origin. Refresh the route, then expire the tag and refresh again.'
 if(expired)hint='The tag expired on the server. The current view is unchanged. Refresh the route to read again.'
 return <div className="ci">
  <div className="ci-title"><div><span className="eyebrow">THE CROSSING / CACHE LAB</span>
   <h1>Cache inspector</h1><p>Follow one Atlas Jacket through the browser, server and catalog.</p></div>
   <img src="/routecraft/cache.svg" width="164" height="84" alt=""/>
   <a href="/migration/cache">New run ↗</a></div>
  <div className="ci-banner">
   <div className="ci-facts">
    <div><small>Current view</small><strong>r{c.revision} · ${c.price}</strong></div>
    <div><small>Origin revision</small><strong>r{origin}</strong></div>
    <div><small>Catalog reads</small><strong>{c.total} <em>+{c.delta} this render</em></strong></div>
    <div><small>{c.persona} · {c.market}</small><strong>{short(c.store)==='none'?'No store':'Store · '+short(c.store)}</strong></div>
   </div>
   <div className="ci-actions">
    <button disabled={busy} onClick={refresh}>Refresh route</button>
    <button disabled={busy} onClick={()=>send('publish')}>Publish revision</button>
    <button disabled={busy} onClick={()=>send('expire')}>Expire tag</button>
   </div>
  </div>
  <p className={'ci-hint'+(stale?' stale':'')} role="status">{busy?'Waiting for the server…':hint}</p>
  {error&&<p role="alert">{error}</p>}
  <div className="ci-main">
   <RequestForm key={c.id} current={c} busy={busy} apply={selection=>send('apply',selection)}/>
   <Layers current={c} origin={origin} expired={expired}/>
  </div>
  <div className="ci-trip">
   <div><strong>Test Back navigation</strong>
    <p>Render <code>{c.id.slice(0,8)}</code> · {returned?.id===c.id?
     returned.previous===c.id?'Back restored the same render. Refresh the route to request a new one.':
      'Back returned a new render. The previous marker was '+returned.previous.slice(0,8)+'.':
     'Visit a static page and come back. Watch whether this render marker changes.'}</p>
   </div>
   <Link href="/migration/cache/shelf" prefetch={false} onNavigate={()=>{marker.current={lab,id:c.id}}}>Visit static control →</Link>
  </div>
  <KeyTest samples={samples}/>
  <History samples={samples}/>
  <details><summary>How this experiment works</summary>
   <p>This run uses dedicated synthetic cookies. The preferred store persists and the SDD hint lasts for the session. Members can fall back to an account preference. The separate market cookie selects one of two public price lists. It never identifies the shopper. The lab uses a fast resolver so you can repeat requests.</p>
   <p>Refresh route calls <code>router.refresh()</code>. Publish revision changes the current market at the origin. Expire tag calls <code>revalidateTag(tag, {'{ expire: 0 }'})</code> for this run, SKU and market. The next public read must refill that entry. A 300 second time-based revalidation can also cause a background read.</p>
   <p>The layer diagram combines observed reads with policy. It does not measure a deployed CDN or inspect private browser cache internals. Use a production build for reliable results. The fixture keeps 64 runs in memory.</p>
  </details>
  <nav><a href="/migration/forge/cache">Fix the cache leak in The Forge →</a><a href="/migration/timeline">Request timeline →</a><a href="/migration/seo">SEO response inspector →</a></nav>
 </div>
}
