import './migration.css'
import Link from 'next/link'
export default function Layout({children}){
 return <div className="migration-shell">
  <header className="workbench-header"><Link href="/migration" prefetch={false} className="workbench-brand"><img src="/routecraft/logo.svg" width="30" height="30" alt=""/>Routecraft <span>/ The Crossing</span></Link><a href="http://127.0.0.1:4100/#guide/migration">Return to course ↗</a></header>
  {children}
  <footer className="workbench-footer">Synthetic local services · Cache Components off · No orders or real accounts<span>Observe → edit → verify → defend</span></footer>
 </div>
}
