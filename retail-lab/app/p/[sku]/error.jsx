'use client'
export default function ErrorView({reset}){
 return <section role="alert"><h1>Product temporarily unavailable</h1><p>Pricing and selection are disabled.</p><button onClick={reset}>Try rendering again</button> <a href="/">All fixtures</a></section>
}
