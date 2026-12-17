import Inspector from './inspector'
import './seo.css'

export const metadata={title:'SEO response inspector · The Crossing'}

export default function SeoPage(){
 return <div className="seo">
  <div className="seo-title">
   <div><span className="eyebrow">THE CROSSING / CRAWLER LAB</span>
    <h1>SEO response inspector</h1>
    <p>Trace the same product from the first HTML bytes to the interactive page.</p>
   </div>
   <img src="/routecraft/scope.svg" width="224" height="98" alt=""/>
  </div>
  <Inspector/>
  <nav><a href="/migration/timeline">Compare request timelines →</a><a href="/migration">Migration workbench</a></nav>
 </div>
}
