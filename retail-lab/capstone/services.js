import 'server-only'
import { getRequestContext } from '../migration/reference/request-context'
import { service, resolveDelivery } from '../lib/migration/operations.mjs'
import { readPageDocument, normalizeComposition, normalize } from '../lib/page-contract.mjs'
import { order } from '../lib/migration/composition.mjs'

// Infrastructure shared by every candidate. These are intentionally independent reads.
export async function pageAPI(sku, release, run) {
  const layout = sku === 'atlas' ? {
    order: release === 'optional' ? ['shipping','details','primary','perk','purchase'] : order,
    release
  } : undefined
  const response = await service('page', {run, sku, layout, contract:'independent'})
  if (response.status === 404) return null
  if (!response.ok) throw Error('Catalog service unavailable')
  return readPageDocument(response)
}

export function project(raw, sku) {
  return sku === 'atlas' ? normalizeComposition(raw, sku) : normalize(raw, sku)
}

export async function locate(run, scenario) {
  return resolveDelivery(await getRequestContext(run), scenario)
}
