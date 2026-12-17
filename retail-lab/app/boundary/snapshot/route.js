import { load } from '../../../lib/load'

export async function GET(){
 return Response.json(await load('atlas'),{headers:{'cache-control':'no-store'}})
}
