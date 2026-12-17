'use client'
import { useEffect,useRef,useState } from 'react'
import { configDraftKey,contract,explainConfig,hints,narrow,objectives,serverMap,solution,starter } from '../../../../lib/forge/config-exercise.mjs'
import { blockNames,choices,defaults,moveBlock,order } from '../../../../lib/migration/composition.mjs'
import { observe } from '../../config/observe'
import { ExerciseNav } from '../exercise-nav'
import { SingleEditor,useSingleDraft } from '../single-editor'

function Storefront({path,canStart}){
 const frame=useRef(null)
 const [run,setRun]=useState('')
 const [sample,report]=useState({})
 // Wait for a restored draft before starting the first navigation.
 useEffect(()=>{if(canStart&&!run)setRun(crypto.randomUUID())},[canStart,run])
 useEffect(()=>{
  if(run)return observe(frame.current,run,report)
 },[run])
 const {marks={},events,rejected,error}=sample
 // Trace sampling ends on the last reveal. Keep fitting the storefront
 // when the editor and preview switch between columns and stacked rows.
 useEffect(()=>{
  if(!events)return
  const element=frame.current
  const product=element.contentDocument?.querySelector('.cp')
  if(!product)return
  const resize=new ResizeObserver(()=>{
   element.style.height=Math.ceil(product.getBoundingClientRect().height)+'px'
  })
  resize.observe(product)
  return ()=>resize.disconnect()
 },[events])
 const time=id=>marks[id]==null?'…':marks[id]+' ms'
 const count=kind=>events?.filter(event=>event.kind===kind).length??'…'
 return <>
  <div className="fr-store">
   {!marks.primary&&!rejected&&!error&&<div className="fr-wait" role="status">Waiting for the product…</div>}
   {run&&<iframe title="Configured storefront" ref={frame} src={path+'&run='+run}/>}
   {error&&<p role="alert">{error}</p>}
  </div>
  <div className="fr-stats" aria-label="Observed preview results">
   <span>Page calls<b>{count('page:start')}</b></span>
   <span>Store calls<b>{count('location:start')}</b></span>
   <span>Hero<b>{rejected?'—':time('primary')}</b></span>
   <span>Delivery<b>{rejected?'—':time('shipping')}</b></span>
  </div>
 </>
}

function Setting({name,value,change}){
 const [label,...options]=choices[name]
 return <label>{label}<select value={value} onChange={e=>change(e.target.value)}>
  {options.map(([id,text])=><option key={id} value={id}>{text}</option>)}
 </select></label>
}

function ownership(id,client){
 if(id==='shipping'||id==='perk')return 'Server slot'
 if(client)return 'Client registry'
 return id==='purchase'?'Server + picker':'Server'
}

function Preview({plan,paused,issue,canStart}){
 const [ids,arrange]=useState(order)
 const [release,publish]=useState(defaults.release)
 const [scenario,simulate]=useState(defaults.scenario)
 const [revision,replay]=useState(0)
 const {registry,wide,wait}=plan
 const client=registry==='client'
 const route=client?'client':wide?'wide':'server'
 const path='/composition/'+route+'?'+new URLSearchParams({...defaults,registry,wait,scenario,release,order:ids.join(',')})
 const valid=release==='current'||release==='optional'
 return <div className="fg-side fg-preview">
  {paused&&<div className="fg-stale" role="status">{issue?'Last valid preview · fix page.tsx to update':'Checking edits…'}</div>}
  <div className="fr-boundary">
   <div className="fg-row">
    <span className="eyebrow">CLIENT BOUNDARY</span>
    <button disabled={paused} onClick={()=>replay(revision+1)}>↻ Replay</button>
   </div>
   <div data-wide={wide}>
    <strong>{!valid?'Product withheld':client?'ClientRegistry':'BuyPanel'}</strong>
    <code>{!valid?'No client props':client?'model + slots':wide?'model':'sku + sizes'}</code>
   </div>
   <p>{!valid?'The page contract fails validation before rendering.':wide?
    '6 model fields · sku, name, currency, price, sizes, blocks':'2 fields · Only the size picker hydrates in the product UI.'}</p>
  </div>
  <Storefront key={path+':'+revision} path={path} canStart={canStart}/>
  <details className="fr-settings">
   <summary>Change the CMS layout or store delay</summary>
   <fieldset disabled={paused}>
    <div className="fr-selects">
     <Setting name="release" value={release} change={publish}/>
     <Setting name="scenario" value={scenario} change={simulate}/>
    </div>
    {release==='optional'&&<p>Optional campaign-v2 skipped. The supported blocks still render.</p>}
    {valid&&<ol>{ids.map((id,index)=><li key={id}>
     <strong>{blockNames[id]}</strong>
     <span>{ownership(id,client)}</span>
     {[-1,1].map(step=><button key={step} aria-label={'Move '+blockNames[id]+(step<0?' up':' down')}
      disabled={!ids[index+step]} onClick={()=>arrange(moveBlock(ids,id,step))}>{step<0?'↑':'↓'}</button>)}
    </li>)}</ol>}
   </fieldset>
  </details>
 </div>
}

export default function ConfigLab({initial}){
 const workspace=useSingleDraft(initial,'config',starter,configDraftKey)
 const {result,draft,paused,issue,hint,setHint,replace,jump}=workspace
 const plan=result.plan
 const checks=[plan.registry==='server',!plan.wide,plan.wait==='slots']
 const count=checks.filter(Boolean).length
 return <div className="forge fr">
  <ExerciseNav active="config"/>
  <div className="fg-intro">
   <div className="fg-anvil" aria-hidden="true"><img src="/routecraft/anvil.svg" alt="" width="80" height="80"/><i/></div>
   <div><span className="eyebrow">THE FORGE / EXERCISE 04</span>
    <h1>Build a server registry</h1>
    <p>Keep one page API. Render blocks in CMS order and isolate the interactive size picker.</p>
   </div>
   <button className="fg-hint" aria-expanded={!!hint} onClick={()=>setHint(hint?0:1)}>{hint?'Close hint':'✦ Get a hint'}</button>
  </div>
  {hint>0&&<div className="fg-help"><strong>Hint {hint} / 3</strong><p>{hints[hint-1]}</p>
   {hint<3?<button onClick={()=>setHint(hint+1)}>Next hint →</button>:
    <button disabled={draft===null} onClick={()=>replace(solution)}>Load solution</button>}
  </div>}
  <div className="fr-examples">
   <span>Replace draft</span>
   <button disabled={draft===null} onClick={()=>replace(serverMap)}>Server map</button>
   <button disabled={draft===null} onClick={()=>replace(narrow)}>Narrow picker</button>
   <small>Live Next.js preview · compiled fixtures only</small>
  </div>
  <div className="fg-workspace">
   <SingleEditor workspace={workspace} contract={contract} reason={explainConfig(plan)}/>
   <Preview plan={plan} paused={paused} issue={issue} canStart={draft!==null&&!workspace.pending}/>
  </div>
  <div className="fg-goals">
   <div className="fg-row"><h2>Code objectives</h2>
    <strong role="status">{paused?'Checks paused':count===3?'✦ Registry ready · 3 / 3':count+' / 3 completed'}</strong>
   </div>
   <div>{objectives.map((text,i)=>
    <button key={text} disabled={paused} data-pass={!paused&&checks[i]} onClick={()=>jump(plan.lines[i])}>
     <i>{paused?'–':checks[i]?'✓':i+1}</i>{text}<small>Ln {plan.lines[i]}</small>
    </button>
   )}</div>
  </div>
  <details><summary>How the registry and live preview work</summary>
   <p>Edit page.tsx using the fixture helpers in store.tsx. Keep the named imports you need, the three assignments and a single return. Choose ClientRegistry or map model.blocks to a Block with a stable ID, slots and a BuyPanel element. Only the buy block renders that element.</p>
   <p>The client registry receives the projected model and server-rendered slots. It can still produce initial HTML, but the browser also loads its rendering code. A server map keeps that code on the server. Passing model to BuyPanel still serializes all six fields, even if it only uses two. The boundary readout describes component props. The browser also receives rendered content and Next.js runtime code.</p>
   <p>Here the page API works without a store. A shared promise lets delivery and the offer wait independently of the hero. If the API requires location to choose the blocks, that dependency must be resolved upstream or separated first.</p>
   <p>Change the CMS order and try a missing buy block. The same validation runs before either registry. Each preview navigation resets the picker. Counts come from the local service trace. Times show when blocks first appear in the preview DOM, measured from navigation.</p>
   <p>A local parser matches your TSX to a compiled route. Unsupported edits pause the preview. Drafts stay in this browser and never execute. Use synthetic data only. Code objectives are separate from mission credit.</p>
  </details>
  <nav><a href="/migration/config">Explore the rendering lab →</a><a href="/migration/imports">Measure client imports →</a></nav>
 </div>
}
