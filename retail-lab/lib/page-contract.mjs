export function normalize(page, sku) {
  if (page?.version !== 1 || page?.product?.sku !== sku ||
      !Array.isArray(page.blocks) || page.blocks.length > 32) throw Error('Envelope mismatch')
  const { name, price, sizes, currency } = page.product
  if (typeof name !== 'string' || !name.length || name.length > 120 ||
      !Number.isFinite(price) || price < 0 || currency !== 'USD' ||
      !Array.isArray(sizes) || !sizes.length || sizes.length > 10 ||
      !sizes.every(s => ['S','M','L','XL'].includes(s)) ||
      typeof page.seo?.title !== 'string' || page.seo.title.length > 140 ||
      page.seo.canonical !== '/p/' + encodeURIComponent(sku)) throw Error('Invalid public facts')
  const ids = new Set(), blocks = [], warnings = []
  for (const b of page.blocks) {
    if (!b || typeof b.id !== 'string' || !b.id || ids.has(b.id)) throw Error('Invalid block ID')
    ids.add(b.id)
    if (b.kind === 'hero' || b.kind === 'buy') blocks.push({ id:b.id, kind:b.kind })
    else if (b.kind === 'copy' && typeof b.body === 'string' && b.body.length < 2000) {
      blocks.push({ id:b.id, kind:b.kind, body:b.body })
    } else if (b.kind === 'campaign-v2') warnings.push('unsupported-optional-campaign')
    else throw Error('Unsupported block')
  }
  for (const kind of ['hero','buy']) {
    if (blocks.filter(b=>b.kind===kind).length !== 1) throw Error('Invalid required blocks')
  }
  return { sku, name, price, currency, sizes, title: page.seo.title,
    canonical: page.seo.canonical, blocks, warnings }
}

export async function pageRequest(sku, caller) {
  const base = typeof window === 'undefined' ? 'http://127.0.0.1:4191/page' : '/fixture/page'
  const res = await fetch(base+'?sku='+encodeURIComponent(sku), {
    cache:'no-store', headers:{'x-lab-caller':caller}, signal: AbortSignal.timeout(4000)
  })
  if (res.status === 404) return null
  if (!res.ok) throw Error('Page service unavailable')
  return res.json()
}

