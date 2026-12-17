'use client'
import { useActionState } from 'react'
import { submit } from './actions'

export default function Purchase({track, lab, id}) {
  const [state, action, pending] = useActionState(submit.bind(null, track, lab, id), null)
  return <form className="summit-cart" action={action}>
    <small>Fixed checkout probe · Atlas M · $89 · North pickup</small>
    <p>The size selector above is for browsing. This separate one-unit order uses the original pickup quote.</p>
    <button disabled={pending}>{pending ? 'Checking…' : state ? 'Replay add' : 'Add quoted item'}</button>
    <output aria-live="polite" data-decision={state?.decision} data-lines={state?.lines} data-replay={String(state?.replay)}>
      {state && (state.decision === 'added' ? 'Added' : state.decision === 'unconfirmed' ? 'Could not confirm' :
        'Review changes to ' + state.decision.split('+').join(', '))}
      {state?.lines != null && ' · '+state.lines+' lines'}
      {state?.replay && ' · replay'}
    </output>
  </form>
}
