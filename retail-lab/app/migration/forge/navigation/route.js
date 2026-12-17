import { startJourney } from '../../../../lib/migration/navigation-run'

export function GET(){
 return startJourney(true)
}
