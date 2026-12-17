import { notFound } from 'next/navigation'
import Link from 'next/link'
import { load } from '../../../lib/load'
import BuyPanel from './buy-panel'
import { recoveryRun } from '../../../lib/recovery.mjs'
import RecoveryLog from './recovery-log'
import { waitForMetadata } from '../../../lib/migration/seo.mjs'

export async function generateMetadata({params,searchParams}){
  const {sku} = await params
  const query = await searchParams
  const run = recoveryRun(sku,query.recovery)
  // Keep the error document's metadata pass from consuming the recovery read.
  if (run) return { title:'Catalog recovery · Routecraft', robots:{index:false} }
  const p = await load(sku,null)
  if (!p) notFound()
  if (sku==='atlas' && query.seo==='slow') await waitForMetadata()
  return { title:p.title, alternates:{canonical:p.canonical} }
}

function block(b,p) {
  switch(b.kind) {
    case 'hero': return <h1 key={b.id}>{p.name}</h1>
    case 'copy': return <p key={b.id}>{b.body}</p>
    case 'buy': return <section key={b.id}>
      <strong>{p.currency} {p.price}</strong>
      <BuyPanel key={p.sku} sku={p.sku} sizes={p.sizes} />
    </section>
    default: throw Error('Unsupported normalized block')
  }
}

export default async function Page({params,searchParams}){
  const {sku} = await params
  const run = recoveryRun(sku,(await searchParams).recovery)
  const p = await load(sku,run)
  if (!p) notFound()
  return <>
    <small>App Router · server registry</small>
    {run && <RecoveryLog run={run} recovered/>}
    {p.blocks.map(b=>block(b,p))}
    <nav>
      <Link prefetch={false} href={sku==='alpine'?'/p/atlas':'/p/alpine'}>Switch product</Link>
      <a href={'/legacy/'+encodeURIComponent(sku)}>Compare Pages</a><a href="/">All fixtures</a>
    </nav>
  </>
}

