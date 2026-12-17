const labels={
 page:'Product page',prefetch:'Query prefetch',load:'Page loader',contract:'Page contract',
 entry:'Client entry',registry:'Block registry',readout:'Product copy',context:'ProductContext',
 picker:'BuyPanel',observer:'Query observer',tanstack:'React Query'
}
const short={page:'Page',prefetch:'Prefetch',load:'Loader',contract:'Contract',entry:'Entry',registry:'Registry',
 readout:'Copy',context:'Context',picker:'BuyPanel',observer:'Observer',tanstack:'Query'}
const roles={server:'Server',client:'Client',both:'Both'}
function explain(key,graph){
 const copy={
  page:'The Server Component reads one Atlas model. Follow each import to see which code can reach the browser.',
  prefetch:'This request owns its QueryClient. The server loads the product and dehydrates the cache. The browser receives that state through the client entry.',
  load:'This server-only loader reads the fixture and normalizes its configuration. React cache reuses the result within the render.',
  contract:'The loader validates the public product and block list. No browser import reaches this module in the eight examples.',
  entry:graph.registry.realm==='client'?'This client entry imports the registry. Its read-only helpers consequently join the browser graph.':'The server creates the registry. Only the purchase slot receives a query observer, although its dehydrated state still contains the page model.',
  registry:graph.registry.realm==='client'?'A client entry imports this file. The registry needs no hooks, yet its render logic and imports ship to the browser.':'The page imports the registry directly. The server supplies the purchase slot, so rendering a picker here does not pull the registry into the browser.',
  readout:'The hero, copy and price have no interactivity. Moving their importer to the server keeps this rendering code off the client.',
  picker:graph.picker.entry?'The size selector is the only client entry. The page passes SKU and sizes. Local state handles selection.':'The picker owns transient size state. Follow its incoming edge to find who supplies the SKU and sizes.',
  observer:'The provider hydrates the page query. This exercise deliberately refetches once on mount. Removing it also removes that freshness behavior.',
  context:'The provider receives the entire product model. Its consumer only needs SKU and sizes. Removing the provider lets the parent pass those fields directly.',
  tanstack:'Server prefetch and the browser observer both import the package. The production bundler can select different exports in each environment.'
 }
 return copy[key]
}

function positions(graph){
 // Coordinates stay stable between toggles so the moving boundary is easy to follow.
 if(!graph.observer){
  const row=graph.entry?245:155
  return {page:[400,53],entry:[486,151],load:[128,155],contract:[128,265],
   registry:[678,row],readout:[678,row+110],context:[400,row],picker:[400,row+(graph.context?110:0)]}
 }
 return {page:[400,49],prefetch:[104,147],entry:[450,147],load:[104,248],contract:[104,349],
  observer:[302,248],tanstack:[302,349],context:[498,248],picker:[498,graph.context?349:248],
  registry:[696,248],readout:[696,349]}
}

function wire(from,to,coords){
 const [x,y]=coords[from],[endX,endY]=coords[to]
 const mid=(y+endY)/2
 if(from==='page'&&to==='registry'&&endY===248)return 'M400 78 C400 111 696 90 696 214'
 if(from==='prefetch'&&to==='tanstack')return 'M104 176 V188 Q104 198 114 198 H191 Q201 198 201 208 V288 Q201 298 211 298 H292 Q302 298 302 308 V315'
 return 'M'+x+' '+(y+29)+' C'+x+' '+mid+' '+endX+' '+mid+' '+endX+' '+(endY-34)
}

export default function Graph({graph,sources,compact=false,focus,setFocus}){
 const coords=positions(graph)
 const keys=Object.keys(graph).sort((a,b)=>coords[a][1]-coords[b][1]||coords[a][0]-coords[b][0])
 const height=graph.entry||graph.context||graph.observer?400:315
 const node=graph[focus]
 const parents=keys.filter(key=>graph[key].imports.includes(focus))
 const detail=key=><button key={key} onClick={()=>setFocus(key)}>{labels[key]}</button>
 return <div className="ig-graph">
  <div className="ig-board">
   <div className="ig-legend">
    <span className="server">Server</span><span className="client">Client</span>
    <span className="both">Both</span><span className="crossing">Client boundary</span>
   </div>
   <div className="ig-canvas" style={{height:compact?height*0.76:height}} role="group" aria-label="Static imports">
    <svg aria-hidden="true" viewBox={'0 0 800 '+height} preserveAspectRatio="none">
     <defs>{['server','client','crossing'].map(type=>
      <marker key={type} id={'arrow-'+type} markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
       <path className={type} fill="currentColor" d="M0 0L6 3L0 6Z"/>
      </marker>)}</defs>
     {keys.flatMap(from=>graph[from].imports.map(to=>{
      const type=graph[to].entry?'crossing':graph[from].realm
      return <path key={from+'-'+to} d={wire(from,to,coords)} className={'ig-wire '+type+(focus===from||focus===to?' active':'')}
       markerEnd={'url(#arrow-'+type+')'}/>
     }))}
    </svg>
    {keys.map(key=>{
     const item=graph[key]
     return <button key={key} className={'ig-node '+item.realm+(item.entry?' boundary':'')}
      style={{left:coords[key][0]/8+'%',top:coords[key][1]/height*100+'%'}} aria-pressed={focus===key}
      aria-label={labels[key]+' · '+roles[item.realm]+(item.entry?' boundary':'')} onClick={()=>setFocus(key)}>
      <span>{labels[key]}</span><b>{short[key]}</b><small>{item.entry?'Boundary':roles[item.realm]}</small>
     </button>
    })}
   </div>
  </div>
  <aside className="ig-detail">
   <span className="eyebrow">MODULE INSPECTOR</span>
   <h2>{labels[focus]}</h2>
   <code>{node.path}</code>
   <p>{explain(focus,graph)}</p>
   {!compact&&<div className="ig-links"><small>Imported by</small>{parents.length?parents.map(detail):'Route root'}</div>}
   {!compact&&<div className="ig-links"><small>Imports</small>{node.imports.length?node.imports.map(detail):'No further lab imports'}</div>}
   {sources[node.path]&&<details key={node.path}>
    <summary>{['load','contract'].includes(focus)?'View imports':'View source'}</summary>
    <pre tabIndex={0}>{sources[node.path]||'No imports'}</pre>
   </details>}
  </aside>
 </div>
}
