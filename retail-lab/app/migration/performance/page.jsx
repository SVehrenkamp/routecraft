import Lab from './lab'
import './performance.css'

export const metadata={title:'Performance engineering · The Crossing',robots:{index:false}}
export default function Page(){
 return <div className="pf">
  <Lab development={process.env.NODE_ENV!=='production'}/>
  <nav><a href="/migration/timeline">Trace a location wait →</a><a href="/migration/imports">Inspect client imports →</a><a href="/migration/navigation">Measure navigation work →</a></nav>
 </div>
}
