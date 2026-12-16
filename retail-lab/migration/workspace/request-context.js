import 'server-only'
import { cookies } from 'next/headers'
import { randomUUID } from 'node:crypto'
import { createSnapshot } from './context.mjs'
import { recordContext } from '../../lib/migration/service'

// Mission 9: export one request-memoized function. A process-wide Map would
// mix sessions; a new cache wrapper inside each call would not share work.
export async function getRequestContext(run){
 const context=createSnapshot((await cookies()).getAll(),()=> 'lab-'+randomUUID())
 const traceId=run||randomUUID()
 await recordContext(traceId,context)
 return {...context,traceId}
}
