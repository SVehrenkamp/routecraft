import Lab from './lab'
import './location.css'

export const metadata={title:'Location & identity · Routecraft',robots:{index:false}}

export default function Page(){
  return <div className="loc">
    <header className="loc-title">
      <div className="eyebrow">Architecture lab　/　03.1</div>
      <h1>Location <em>&amp;</em> identity</h1>
      <p>Which parts of the storefront need a confirmed store?</p>
    </header>
    <Lab/>
    <nav aria-label="Related experiments">
      <a href="/migration/timeline">Pages vs App timeline →</a>
      <a href="/migration/cache">Cache inspector →</a>
      <a href="/migration/performance">Performance lab →</a>
    </nav>
  </div>
}
