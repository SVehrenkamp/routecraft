import './theme.css'
export const metadata = { metadataBase: new URL('http://127.0.0.1:3000') }

export default function Layout({children}) {
  return <html lang="en"><body><main>{children}</main></body></html>
}

