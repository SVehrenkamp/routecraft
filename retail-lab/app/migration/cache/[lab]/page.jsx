import { notFound } from 'next/navigation'
import { validLab } from '../../../../lib/migration/cache-policy.mjs'
import { sample } from '../../../../lib/migration/cache-server'
import Inspector from './inspector'
import './cache.css'

export const metadata={title:'Cache inspector · The Crossing',robots:{index:false}}
export default async function CachePage({params}){
 const {lab}=await params
 if(!validLab(lab))notFound()
 const current=await sample(lab)
 if(!current)return <section><h1>This cache run has expired.</h1><a href="/migration/cache">Start a new run</a></section>
 const {market,outcome,delta,locationReads,visitor,store,preferred,price,memoized}=current
 return <>
  <span hidden data-cache-sample={JSON.stringify({market,outcome,delta,locationReads,visitor,store,preferred,price,memoized})}/>
  <Inspector lab={lab} current={current}/>
 </>
}
