import { changeView,readView } from '../../../../../../lib/migration/navigation-control'

export { readView as GET }
export function POST(request,context){
 return changeView(request,context,true)
}
