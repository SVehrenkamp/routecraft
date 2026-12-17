import { analyzeNavigation } from '../../../../../lib/forge/navigation-analysis.mjs'
import { starter } from '../../../../../lib/forge/navigation-exercise.mjs'
import SharedLayout from '../../../navigation/[lab]/journey'
import NavigationLab from './navigation-lab'
import '../../forge.css'
import './navigation.css'

export const metadata={title:'The Forge · Navigate between products',robots:{index:false}}

export default function Layout({children}){
 return <SharedLayout>
  <NavigationLab initial={analyzeNavigation(starter).plan}>{children}</NavigationLab>
 </SharedLayout>
}
