import Studio from './studio'
import './config.css'

export const metadata={title:'Configuration-driven rendering · The Crossing',robots:{index:false}}
export default function Page(){
 return <div className="cfg">
  <Studio/>
  <nav><a href="/migration/forge/config">Build a server registry in The Forge →</a><a href="/migration">Set workbench cookies →</a><a href="/migration/timeline">Compare router timelines →</a><a href="/migration/imports">Measure client imports →</a></nav>
 </div>
}
