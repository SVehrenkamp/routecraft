import { NextResponse } from 'next/server'
import { randomUUID } from 'node:crypto'
import { COOKIE,validStore,validVisitor } from '../../../lib/migration/policy.mjs'

export async function POST(request){
 const form=await request.formData()
 const implementation=form.get('implementation')==='reference'?'reference':'workspace'
 const contract=form.get('contract')==='coupled'?'coupled':'independent'
 const scenario=['slow','fast','timeout','unavailable'].includes(form.get('scenario'))?form.get('scenario'):'slow'
 const query=new URLSearchParams({contract,scenario,run:randomUUID()})
 // A relative Location keeps the browser's origin (and its new cookies).
 // Next's normalized request URL can replace a loopback IP with localhost.
 const location=form.get('view')==='timeline'
  ? '/migration/timeline?'+new URLSearchParams({contract,scenario,implementation})
  : '/migration/'+implementation+'/atlas?'+query
 const response=new NextResponse(null,{status:303,headers:{location}})
 const options={httpOnly:true,sameSite:'lax',path:'/'}
 const set=(name,value,extra={})=>response.cookies.set(name,value||'',{...options,...extra,...(!value?{maxAge:0}:{})})
 set(COOKIE.preferred,validStore(form.get('preferred')),{maxAge:60*60*24*30})
 set(COOKIE.sdd,validStore(form.get('sdd'))) // Session cookie: no persistent maxAge.
 set(COOKIE.account,['member-a','member-b'].includes(form.get('persona'))?form.get('persona'):null)
 const current=validVisitor(request.cookies.get(COOKIE.visitor)?.value)
 set(COOKIE.visitor,form.get('visitor')==='missing'?null:form.get('visitor')==='rotate'||!current?'lab-'+randomUUID():current,{maxAge:60*60*24*365})
 return response
}
