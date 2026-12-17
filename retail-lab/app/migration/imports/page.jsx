import { sourceGraphs } from '../../../lib/migration/import-source.mjs'
import Explorer from './explorer'
import { variants,baseline } from '../../../lib/migration/imports.mjs'
import './imports.css'

export const metadata={title:'Client import graph · The Crossing'}
export default async function Page({searchParams}){
 const {variant}=await searchParams
 const {graphs,sources}=await sourceGraphs()
 return <div className="ig">
  <Explorer initial={variants.includes(variant)?variant:baseline} graphs={graphs} sources={sources} development={process.env.NODE_ENV!=='production'}/>
  <nav><a href="/migration/forge/query">Practice retiring React Query →</a><a href="/migration">Migration workbench →</a><a href="/migration/seo">Inspect serialized HTML →</a></nav>
 </div>
}
