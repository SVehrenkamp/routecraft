'use client'
import { useState, useRef, useEffect } from 'react'
import { ms } from '../../../lib/migration/location-plan.mjs'

// Small pixel glyphs keep the two branches recognizable in the compact layout.
const art={
  session:'M5 1h6v2h2v5h-2v2H5V8H3V3h2z M3 11h10v1h2v3H1v-3h2z',
  page:'M3 1h7v2h2v2h2v10H3z M5 6v1h5V6z M5 9v1h7V9z M5 12v1h5v-1z',
  html:'M1 2h14v10H9v1h3v2H4v-2h3v-1H1z M3 4v6h10V4z',
  location:'M5 1h6v1h2v2h1v5h-2v2h-1v1h-1v2H9v1H7v-1H6v-2H5v-1H4V9H2V4h1V2h2z M6 4v4h4V4z',
  hint:'M2 2h12v9H8l-4 4v-4H2z M5 5v2h6V5z',
  hydrate:'M9 0h3L9 6h6L5 16l2-7H1z',
  delivery:'M1 3h9v3h3v2h2v5h-2v2h-3v-2H6v2H3v-2H1z M10 8v2h3V8z M3 5v5h5V5z'
}

const desktop={session:[0,0],page:[1,0],html:[2,0],location:[0,1],hint:[1,1],delivery:[2,1]}
const phone={session:[0,0],page:[1,0],html:[1,1],location:[0,1],hint:[0,2],delivery:[1,2]}
const clientDesktop={...desktop,hydrate:[2,1],location:[1,1],delivery:[0,1]}
const clientPhone={...phone,hydrate:[0,1],location:[0,2],delivery:[1,2]}

function geometry(nodes,width){
  const mobile=width<615, client=!!nodes.hydrate
  const layout=client?(mobile?clientPhone:clientDesktop):
    mobile&&nodes.hint?{...phone,hint:[1,2],delivery:[0,2]}:mobile?phone:desktop
  const gap=mobile?24:60, margin=mobile?8:26, rows=mobile?3:2, cols=mobile?2:3
  const w=Math.min(192,(width-2*margin-gap*(cols-1))/cols)
  const h=mobile?100:94, pitch=mobile?146:176
  const height=pitch*(rows-1)+h+68
  const positions={}
  for(const id in nodes){
    const [col,row]=layout[id]
    const x=margin+col*(width-2*margin-w)/(cols-1),y=30+row*pitch
    positions[id]={x,y,cx:x+w/2,cy:y+h/2}
  }
  function path(from,to){
    const a=positions[from],b=positions[to]
    if(a.y===b.y){
      if(nodes.hint&&from==='location'&&to==='delivery')
        return 'M'+a.cx+' '+(a.y+h)+' V'+(height-15)+' H'+b.cx+' V'+(b.y+h+4)
      const d=Math.sign(b.x-a.x)
      return 'M'+(a.cx+d*w/2)+' '+a.cy+' H'+(b.cx-d*(w/2+4))
    }
    if(a.x===b.x){
      const d=Math.sign(b.y-a.y)
      return 'M'+a.cx+' '+(a.cy+d*h/2)+' V'+(b.cy-d*(h/2+4))
    }
    // Diagonal prerequisites run in the empty gutter between rows.
    const d=Math.sign(b.y-a.y),mid=(a.cy+b.cy)/2
    const target=b.cx+(to==='html'?-w*.23:0)
    const source=a.cx+(from==='location'?w*.23:0)
    return 'M'+source+' '+(a.cy+d*h/2)+' V'+mid+' H'+target+' V'+(b.cy-d*(h/2+4))
  }
  return {w,h,height,positions,path}
}

export default function Graph({plan,at,selected,select}){
  const ref=useRef(null)
  const [width,setWidth]=useState(760)
  useEffect(()=>{
    const observer=new ResizeObserver(([entry])=>setWidth(entry.contentRect.width))
    observer.observe(ref.current)
    return ()=>observer.disconnect()
  },[])
  const {nodes}=plan
  const {w,h,height,positions,path}=geometry(nodes,width)
  const edges=Object.values(nodes).flatMap(n=>n.parents.map(from=>({from,to:n.id})))
  return <div className="loc-graph" ref={ref} style={{height}}>
    <svg width="100%" height={height} aria-hidden="true">
      <defs>{['gold','mint','dim'].map(color=><marker key={color} id={'loc-'+color} viewBox="0 0 8 8"
        refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
        <path d="M0 0 L8 4 L0 8Z" fill={'var(--'+color+')'}/>
      </marker>)}</defs>
      {edges.map(({from,to})=>{
        const gate=from==='location'&&to!=='delivery'
        const ready=at>=nodes[from].end
        const color=ready?gate?'gold':'mint':'dim'
        return <g key={from+to} data-edge={from+'-'+to}>
          <path d={path(from,to)} fill="none" stroke={'var(--'+color+')'} strokeWidth={gate?3:2}
            strokeDasharray={ready?undefined:'4 5'} markerEnd={'url(#loc-'+color+')'}/>
          {ready&&<path d={path(from,to)} fill="none" className="loc-signal"/>}
        </g>
      })}
    </svg>
    {Object.values(nodes).map(node=>{
      const {id,name,scope,start,end}=node
      const done=at>=end, active=!done&&at>=start
      const state=done?'ready':active?'running':'waiting'
      const gate=id==='location'&&['join','serial'].includes(plan.policy)
      const denied=(plan.rejected&&['page','html','delivery'].includes(id))||
        (plan.result.status==='unavailable'&&['location','delivery'].includes(id))
      return <button key={id} type="button" className="loc-node" data-phase={state} data-id={id}
        style={{left:positions[id].x,top:positions[id].y,width:w,height:h}}
        data-tone={done&&denied?'bad':gate?'gold':node.scope==='Private'?'sky':'mint'} aria-pressed={selected===id}
        onClick={()=>select(id)}>
        <span><svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true"><path fillRule="evenodd" d={art[id]}/></svg>
          {gate?'BLOCKS HTML':scope}</span>
        <b>{name}</b><small>{done?ms(end):active?'Running…':'Waiting'}</small>
        {active&&<i style={{width:100*(at-start)/node.duration+'%'}}/>}
      </button>
    })}
  </div>
}
