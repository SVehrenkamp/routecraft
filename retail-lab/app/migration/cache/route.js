import { randomUUID } from 'node:crypto'
import { catalogState } from '../../../lib/migration/cache-server'

export async function GET(){
 const lab=randomUUID().replaceAll('-','')
 await catalogState('start',lab,'north')
 return new Response(null,{status:303,headers:{location:'/migration/cache/'+lab,'cache-control':'private, no-store'}})
}
