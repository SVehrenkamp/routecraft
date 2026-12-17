export function Hero({name}){
 return <h1>{name}</h1>
}

export function Description({body}){
 return <p>{body}</p>
}

export function Price({currency,price}){
 return <strong>{currency} {price}</strong>
}
