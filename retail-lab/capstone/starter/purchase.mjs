// The current command silently substitutes the latest offer for the one shown.
// The service remains the only authority allowed to commit a line.
export function command({id, shown, current}) {
  return {action:'add', id, revision:current.revision, quantity:1}
}

export function outcome(result) {
  return result.error ? 'unconfirmed' : 'added'
}
