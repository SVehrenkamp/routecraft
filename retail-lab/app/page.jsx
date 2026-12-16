import Link from 'next/link'
export default function Page(){
 return <>
  <small>Routecraft · Comparison lab</small>
  <h1>One page service, two renderers</h1>
  <p>Start the fixture service first. Compare the same jacket on a cold entry and a navigation within each router. Watch the fixture terminal and browser Network panel.</p>
  <nav><a href="/legacy/atlas">Pages baseline</a><Link prefetch={false} href="/p/atlas">App Router target</Link></nav>
  <h2>Test the target</h2>
  <p><Link prefetch={false} href="/migration">The Crossing · executable migration workbench →</Link></p>
  {['optional','invalid','outage','missing','slow'].map(id=><p key={id}><a href={'/p/'+id}>{id}</a></p>)}
 </>
}
