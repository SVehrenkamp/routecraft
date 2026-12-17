export function command({id, shown}) {
  return {action:'add', id, revision:shown.revision, quantity:1}
}

export function outcome(result) {
  if (!result.receipt || result.error) return 'unconfirmed'
  const issues = result.receipt.issues
  return issues.length ? issues.join('+') : 'added'
}
