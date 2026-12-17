import 'server-only'
import { cookies } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { validLab } from '../../lib/migration/cache-policy.mjs'
import { defaults, validOptions, snapshot } from '../../lib/migration/location-plan.mjs'

export async function readVisit(run){
  const jar=await cookies()
  const get=key=>jar.get('rc_plan_'+key)?.value
  if(!validLab(run)||run!==get('run'))return null
  const [strategy,contract,scenario,catalog]=(get('plan')||'').split('.')
  const options={...defaults,strategy,contract,scenario,catalog}
  if(!validOptions(options))return null
  const values=Object.fromEntries(['account','sdd','preferred','visitor'].map(key=>[key,get(key)]))
  const context=snapshot(values,()=> 'lab-'+randomUUID())
  return {options,context:{...context,traceId:run}}
}
