import { startCartRun } from '../../../../lib/migration/cart-run'

export function GET(){
 return startCartRun(true)
}
