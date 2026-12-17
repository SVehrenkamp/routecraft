'use server'
import { sessionCart } from '../../../../lib/migration/cart-server'

export async function transact(lab,command){
 if(!['read','price','stock','store','add'].includes(command?.action))return {error:'Unknown command.'}
 return sessionCart(lab,command)
}
