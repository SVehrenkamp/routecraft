'use client'
export default function ErrorView({retry}){
 return <section role="alert" className="delivery unavailable"><div><h1>Product facts could not be loaded</h1><p>Check the fixture service and the edited contract. This failure is not evidence that the product is missing.</p><button onClick={retry}>Try again</button> <a href="/migration">Return to the workbench</a></div></section>
}
