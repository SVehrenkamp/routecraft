// One synthetic outage per exercise. Only Atlas participates.
export function recoveryRun(sku,value){
  return sku==='atlas' && typeof value==='string' && /^recovery-[a-f0-9]{32}$/.test(value)
    ? value : null
}
