import { inputs } from '../../../lib/migration/operations.mjs'
import Timeline from './timeline'
import './timeline.css'

export const metadata={title:'Request timeline · The Crossing'}
export default async function TimelinePage({searchParams}){
 const query=await searchParams
 const {contract,scenario}=inputs(query)
 return <div className="timeline">
  <div className="tl-title"><div><span className="eyebrow">THE CROSSING / ARCHITECTURE LAB</span>
   <h1>Request timeline</h1></div><a href="/migration">Change session cookies ↗</a></div>
  <Timeline initial={{contract,scenario,implementation:query.implementation==='workspace'?'workspace':'reference'}}/>
  <nav><a href="/migration/location">Explore location strategies →</a><a href="/migration/forge">Practice in The Forge →</a>
  <a href="/migration/seo">Inspect HTML, metadata and the hydrated DOM →</a></nav>
 </div>
}
