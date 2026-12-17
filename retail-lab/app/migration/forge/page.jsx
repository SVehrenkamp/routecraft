import { analyze } from '../../../lib/forge/analyze.mjs'
import { starter } from '../../../lib/forge/exercise.mjs'
import Forge from './forge'
import './forge.css'

export const metadata={title:'The Forge · Break the waterfall',robots:{index:false}}

export default function ForgePage(){
 return <Forge initial={analyze(starter).plan}/>
}
