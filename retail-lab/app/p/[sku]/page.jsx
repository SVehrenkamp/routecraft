import { notFound } from 'next/navigation'
import Link from 'next/link'
import { load } from '../../../lib/load'
import BuyPanel from './buy-panel'

export async function generateMetadata({params}){
  const {sku} = await params
  const p = await load(sku)
  if (!p) notFound()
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

export default async function Page({params}){
  const {sku} = await params
  const p = await load(sku)
  if (!p) notFound()
  return <>
    <small>App Router · server registry</small>
    {p.blocks.map(b=>block(b,p))}
    <nav>
      <Link prefetch={false} href={sku==='alpine'?'/p/atlas':'/p/alpine'}>Switch product</Link>
      <a href={'/legacy/'+encodeURIComponent(sku)}>Compare Pages</a><a href="/">All fixtures</a>
    </nav>
  </>
}

