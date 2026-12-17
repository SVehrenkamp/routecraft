import { createServer } from 'node:http'
import { fixture } from './fixture.mjs'
import { migrationFixture } from './migration/fixture.mjs'
import { recoveryRun } from './recovery.mjs'

export function createFixtureServer(benchmarkPort=3000){
 let calls=0
 const migration=migrationFixture(benchmarkPort)
 return createServer(async(req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1')
  if(await migration.handle(req,res,url))return
  if(url.pathname!=='/page' || req.method!=='GET'){res.writeHead(404).end();return}
  const sku=url.searchParams.get('sku'),ms=sku==='slow'?1300:140
  const run=recoveryRun(sku,url.searchParams.get('recovery'))
  const {status,data}=run?migration.catalogRead(run):fixture(sku)
  console.log(++calls,JSON.stringify(sku),status,ms+'ms',req.headers['x-lab-caller'])
  const timer=setTimeout(()=>{
   res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'})
   res.end(JSON.stringify(data))
  },ms)
  res.once('close',()=>clearTimeout(timer))
 })
}
