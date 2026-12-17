import { sourceGraphs } from '../../../../lib/migration/import-source.mjs'
import { baseline } from '../../../../lib/migration/imports.mjs'
import { analyzeQuery } from '../../../../lib/forge/query-analysis.mjs'
import { queryFiles } from '../../../../lib/forge/query-exercise.mjs'
import QueryLab from './query-lab'
import '../../imports/imports.css'
import '../forge.css'
import './query.css'

export const metadata={title:'The Forge · Retire React Query',robots:{index:false}}

export default async function QueryPage(){
 const {graphs,sources}=await sourceGraphs()
 return <QueryLab initial={analyzeQuery(queryFiles(baseline)).plan} graphs={graphs} sources={sources}
  development={process.env.NODE_ENV!=='production'}/>
}
