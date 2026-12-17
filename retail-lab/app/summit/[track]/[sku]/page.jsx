import Link from 'next/link'
import { cache } from 'react'
import { randomUUID } from 'node:crypto'
import { notFound } from 'next/navigation'
import * as workspace from '../../../../capstone/workspace/product'
import * as starter from '../../../../capstone/starter/product'
import * as reference from '../../../../capstone/reference/product'
import { inputs } from '../../../../lib/migration/operations.mjs'
import { validLab } from '../../../../lib/migration/cache-policy.mjs'
import Purchase from '../../purchase'

const tracks = {workspace, starter, reference}
const trace = cache(() => randomUUID())
async function options({params, searchParams}) {
  const {track, sku} = await params
  if (!Object.hasOwn(tracks, track)) notFound()
  const query = await searchParams
  const {scenario, run} = inputs(query)
  const release = ['optional','missing','schema','duplicate'].includes(query.release) ? query.release : 'current'
  return {track, sku, release, scenario, run:run || trace(), lab:validLab(query.lab) ? query.lab : ''}
}

export async function generateMetadata(props) {
  const request = await options(props)
  return tracks[request.track].metadata(request)
}

export default async function Page(props) {
  const request = await options(props)
  const {track, sku, release, scenario, lab} = request
  const Storefront = tracks[track].default
  const cart = lab && sku === 'atlas' ? <Purchase track={track} lab={lab} id={lab}/> : null
  const next = sku === 'atlas' ? 'alpine' : 'atlas'
  return <>
    <small>SUMMIT PASS · {track} / {release} / {scenario}</small>
    <article className="summit-product"><Storefront {...request} cart={cart}/></article>
    <nav><Link prefetch={false} href={'/summit/'+track+'/'+next+'?'+new URLSearchParams({release,scenario,lab})}>Switch product</Link>
      <a href="/summit">New session</a><a href="http://127.0.0.1:4100/#capstone/validate">Review evidence ↗</a></nav>
  </>
}
