import Sequence from '../../migration/course-contract.cjs'
export const metadata = {title:'Summit Pass · Capstone storefront'}

export default function Summit() {
  return <div className="summit-launch">
    <header><small>FINAL EXPEDITION　/　NORTHSTAR OUTFITTERS</small>
    <h1>Summit Pass</h1></header>
    <p>Test your Atlas launch candidate. Choose the CMS release, stress the delivery service and change pickup terms between quote and commit.</p>
    <form action="/summit/start" method="post">
      <label>CMS release<select name="release">
        <option value="current">Original collection</option><option value="optional">Reorder + new campaign</option>
        <option value="missing">Missing purchase</option><option value="duplicate">Duplicate block</option><option value="schema">New schema</option>
      </select></label>
      <label>Delivery resolver<select name="scenario">
        <option value="slow">1 second</option><option value="fast">40 ms</option><option value="timeout">Over budget</option><option value="unavailable">Outage</option>
      </select></label>
      <label>Session delivery store<select name="store"><option value="west">West</option><option value="east">East</option></select></label>
      <label>Pickup after quote<select name="drift">
        <option value="all">Store, price & stock change</option><option value="stable">No changes</option><option value="price">Price rises</option>
        <option value="stock">Sold out</option><option value="store">Pickup moves west</option>
      </select></label>
      <button>Launch workspace →</button>
    </form>
    <p>Each launch starts a new synthetic cart in this browser. Old tabs lose access. Pickup and same-day delivery use separate store decisions.</p>
    <h2>Release gates</h2>
    <p>Run <code>npm run capstone:grade</code> after editing your two workspace files. Import the JSON report in the workshop.</p>
    <ol>{Sequence.summit.gates.map(([id,label])=><li key={id}>{label}</li>)}</ol>
    <nav><a href="http://127.0.0.1:4100/#capstone">Design & defense ↗</a><a href="/legacy/atlas?timeline=1&scenario=slow">Pages baseline</a></nav>
  </div>
}
