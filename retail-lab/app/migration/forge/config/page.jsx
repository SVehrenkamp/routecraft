import { analyzeConfig } from '../../../../lib/forge/config-analysis.mjs'
import { starter } from '../../../../lib/forge/config-exercise.mjs'
import ConfigLab from './config-lab'
import '../forge.css'
import './config.css'

export const metadata={title:'The Forge · Build a server registry',robots:{index:false}}

export default function ConfigPage(){
 return <ConfigLab initial={analyzeConfig(starter).plan}/>
}
