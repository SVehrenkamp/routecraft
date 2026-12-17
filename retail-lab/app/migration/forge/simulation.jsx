import { useEffect,useState } from 'react'
import { frameAt,profiles } from '../../../lib/forge/exercise.mjs'

const ms=n=>n.toLocaleString('en-US')+' ms'
const percent=(n,total)=>100*n/total+'%'

function Storefront({run,at,compare}){
 const state=frameAt(run,at)
 return <div className="fg-preview">
  <div className="fg-window"><span><i/><i/><i/></span><span>northstar / p / atlas</span><b>{compare?'Starter':'Preview'}</b></div>
  {state==='waiting'?<div className="fg-wait">
   <strong>Waiting for product HTML</strong>
   <span>{at<run.start.page?'Location is holding the API call.':at<run.end.page?'Reading the page API…':'The product is ready. Delivery still blocks the render.'}</span>
  </div>:<>
   <div className="fg-product">
    <div>TRAIL SERIES</div><strong>Atlas Jacket</strong><span>$89.00</span>
   </div>
   <div className={'fg-delivery '+state}>
    <i/>{state==='resolved'?'Same-day delivery · West':state==='pending'?'Checking delivery…':'Delivery unavailable'}
   </div>
  </>}
 </div>
}

function Plot({run,at,seek}){
 const total=run.baseline
 const lanes=[
  ['Location',run.start.store,run.end.store,'location'],
  ['Page API',run.start.page,run.end.page,'api'],
  ['Product HTML',null,run.product,'product'],
  ['Delivery HTML',null,run.delivery,'delivery']
 ]
 return <div className="fg-plot">
  <div className="fg-axis"><span>0</span><span>{ms(total/2)}</span><span>{ms(total)}</span></div>
  {lanes.map(([name,start,end,key])=>
   <button key={key} className="fg-lane" data-lane={key} onClick={()=>seek(end)}
    title={name+' · '+(start===null?'show at '+ms(end):ms(start)+' to '+ms(end))}>
    <span>{name}</span>
    <span className="fg-track">
     {start===null?<><i className="fg-line" style={{width:percent(end,total)}}/><i className="fg-diamond" style={{left:percent(end,total)}}/></>:
      <i className="fg-bar" style={{left:percent(start,total),width:percent(end-start,total)}}/>}
     <i className="fg-cursor" style={{left:percent(at,total)}}/>
    </span>
    <b>{ms(end)}</b>
   </button>
  )}
  <div className="fg-scrub">
   <label htmlFor="fg-position">Playhead</label>
   <input type="range" id="fg-position" min="0" max={total} value={at} aria-valuetext={ms(at)} onChange={e=>seek(+e.target.value)}/>
   <output htmlFor="fg-position">{ms(at)}</output>
  </div>
 </div>
}

export default function Simulation({run,baseline,profile,setProfile,paused}){
 const [at,setAt]=useState(run.product)
 const [playing,setPlaying]=useState(false)
 const saved=run.baseline-run.product
 const [compare,setCompare]=useState(false)
 const visible=compare?baseline:run
 function seek(value){setPlaying(false);setAt(value)}
 useEffect(()=>{
  if(paused)setPlaying(false)
 },[paused])
 useEffect(()=>{
  if(!playing)return
  const origin=performance.now()-at/run.baseline*3600
  let frame
  function tick(now){
   const progress=Math.min(1,(now-origin)/3600)
   setAt(Math.max(0,Math.round(run.baseline*progress)))
   if(progress<1)frame=requestAnimationFrame(tick)
   else setPlaying(false)
  }
  frame=requestAnimationFrame(tick)
  return ()=>cancelAnimationFrame(frame)
 },[playing,run.baseline])
 function toggle(){
  if(!playing&&at===run.baseline)setAt(0)
  setPlaying(!playing)
 }
 return <div className="fg-output">
  <Storefront run={visible} compare={compare} at={at}/>
  <div className="fg-timeline">
   <div className="fg-row"><h2>Request timeline</h2>
    <button disabled={paused} onClick={toggle}>{playing?'Ⅱ Pause':at===run.baseline?'↻ Replay':'▶ Play'}</button>
   </div>
   <div className="fg-settings">
    <label>Location delay
     <select value={profile} disabled={paused} onChange={e=>setProfile(e.target.value)}>
      {Object.entries(profiles).map(([key,n])=><option key={key} value={key}>{ms(n)}{key==='timeout'?' · timeout':''}</option>)}
     </select>
    </label>
    <span>Simulated · end times</span>
   </div>
   <Plot run={visible} at={at} seek={seek}/>
   <div className="fg-delta">
    <span>Product · {ms(run.baseline)} → <strong>{ms(run.product)}</strong>{saved>0&&<b> · {ms(saved)} earlier</b>}</span>
    {saved>0?<button disabled={paused} aria-pressed={compare} onClick={()=>setCompare(!compare)}>{compare?'Show my code':'Show starter'}</button>:<b>Starter timing</b>}
   </div>
  </div>
 </div>
}
