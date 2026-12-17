import { randomUUID } from 'node:crypto'

export function GET(){
  const run='recovery-'+randomUUID().replaceAll('-','')
  return new Response(null,{status:303,headers:{
    location:'/p/atlas?recovery='+run,
    'cache-control':'private, no-store'
  }})
}
