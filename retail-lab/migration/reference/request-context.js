import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { createSnapshot } from './context.mjs'
import { recordContext } from '../../lib/migration/service'

export const getRequestContext=cache(async(run)=>{
 const context=createSnapshot((await cookies()).getAll(),()=> 'lab-'+randomUUID())
 const traceId=run||randomUUID()
 await recordContext(traceId,context)
 return {...context,traceId}
})
