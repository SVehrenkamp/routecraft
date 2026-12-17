import 'server-only'
import { cache } from 'react'
import { normalize, pageRequest } from './page-contract.mjs'

// Request reuse only. This fixture has one market, locale and public SKU.
export const load = cache(async (sku, recovery) => {
  const raw = await pageRequest(sku, 'app-server', recovery)
  if (!raw) return null
  const model = normalize(raw, sku)
  model.warnings.forEach(code => console.warn('[page contract]', code))
  return model
})

