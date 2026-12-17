'use server'
import { sessionCart } from '../../lib/migration/cart-server'
import * as workspace from '../../capstone/workspace/purchase.mjs'
import * as reference from '../../capstone/reference/purchase.mjs'
import * as starter from '../../capstone/starter/purchase.mjs'

export async function submit(track, lab, id) {
  const policy = track === 'reference' ? reference : track === 'starter' ? starter : workspace
  const state = await sessionCart(lab, {action:'read'})
  if (state.error) return {decision:'unconfirmed'}
  const input = policy.command({id, shown:state.original, current:state.current})
  if (input?.action !== 'add' || input.quantity !== 1 || input.id !== id) return {decision:'unconfirmed'}
  const result = await sessionCart(lab, input)
  return {decision:policy.outcome(result), lines:result.lines?.length, replay:result.replay}
}
