import Link from 'next/link'
export default function Page(){
 return <>
  <small>Routecraft · Comparison lab</small>
  <h1>One page service, two renderers</h1>
  <p>Start the fixture service first. Compare the same jacket on a cold entry and a navigation within each router. Watch the fixture terminal and browser Network panel.</p>
  <nav><a href="/legacy/atlas">Pages baseline</a><Link prefetch={false} href="/p/atlas">App Router target</Link></nav>
  <h2>Test the target</h2>
  <p><a href="/migration/forge">The Forge · Edit TSX and watch the storefront stream →</a></p>
  <p><a href="/migration/forge/query">The Forge · Retire React Query and trace the client imports →</a></p>
  <p><a href="/migration/forge/cache">The Forge · Fix a cache leak across shoppers and markets →</a></p>
  <p><a href="/migration/forge/config">The Forge · Build a server registry from one page API →</a></p>
  <p><a href="/migration/forge/cart">The Forge · Protect the cart from stale offers →</a></p>
  <p><a href="/migration/forge/navigation">The Forge · Navigate between products and repair stale views →</a></p>
  <p><a href="/migration/performance">Performance engineering · Benchmark both routers across networks, cache states and location delays →</a></p>
  <p><a href="/migration/navigation">Navigation lifecycle · Follow state, cache and requests through Back and Forward →</a></p>
  <p><a href="/migration/config">Configuration-driven rendering · Reorder the page and stream location slots →</a></p>
  <p><a href="/migration/cart">Transaction consistency · Change price, stock and pickup before adding to cart →</a></p>
  <p><Link prefetch={false} href="/migration">The Crossing · executable migration workbench →</Link></p>
  <p><a href="/migration/imports">Client import graph · Measure eight product boundaries →</a></p>
  <p><a href="/migration/cache">Cache inspector · Test sharing across sessions →</a></p>
  <p><Link prefetch={false} href="/migration/seo">SEO response inspector · Compare crawler responses →</Link></p>
  <p><a href="/recovery">Mission 16 · Recover from a catalog outage →</a></p>
  {['optional','invalid','outage','missing','slow'].map(id=><p key={id}><a href={'/p/'+id}>{id}</a></p>)}
 </>
}
