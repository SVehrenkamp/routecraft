const products = {
  atlas: { name: 'Atlas Jacket', price: 89, sizes: ['S','M','L'] },
  alpine: { name: 'Alpine Parka', price: 129, sizes: ['M','L','XL'] }
}

export function fixture(sku) {
  if (sku === 'outage') return { status: 503, data: { error: 'Temporary outage' } }
  const id = ['optional','invalid','slow'].includes(sku) ? 'atlas' : sku
  if (!Object.hasOwn(products, id)) return { status: 404, data: { error: 'Unknown product' } }
  const blocks = [
    { id: 'primary', kind: 'hero' },
    { id: 'details', kind: 'copy', body: 'A breathable shell with a high collar and a packable hood.' },
    { id: 'purchase', kind: 'buy' }
  ]
  if (sku === 'optional') blocks.splice(1, 0, { id: 'ad', kind: 'campaign-v2' })
  if (sku === 'invalid') blocks.pop()
  return { status: 200, data: {
    version: 1, product: { sku, ...products[id], currency: 'USD' },
    blocks, revision: 'catalog-42',
    seo: { title: products[id].name + ' | Northstar', canonical: '/p/' + sku },
    merchandising: { collection: 'Alpine range', unusedCopy: 'extra public data '.repeat(900) }
  } }
}

