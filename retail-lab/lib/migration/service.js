import 'server-only'

export const fixtureOrigin=()=>process.env.ROUTECRAFT_FIXTURE_ORIGIN||'http://127.0.0.1:4191'
export async function service(path,data,timeout=4000){
 return fetch(fixtureOrigin()+'/migration/'+path,{
  method:'POST',cache:'no-store',headers:{'content-type':'application/json'},
  body:JSON.stringify(data),signal:AbortSignal.timeout(timeout)
 })
}
export async function recordContext(run,context){
 const res=await service('event',{run,kind:'context-created',persona:context.persona,visitorSource:context.visitor.source})
 if(!res.ok)throw Error('The local fixture service is unavailable')
}
