import type { Metadata } from 'next'
import { wedding as w } from '@/lib/content'
import { startPrelude } from '@/lib/prelude'
import './globals.css'
import './cinema.css'
export const metadata: Metadata = {
  title: w.couple + ' | Wedding Invitation',
  description: 'A wedding invitation from ' + w.couple + ' for ' + w.shortDate + ' in ' + w.town + '.',
  robots: { index: false, follow: false }
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en-ZA" suppressHydrationWarning><head>
    <script dangerouslySetInnerHTML={{__html:startPrelude}}/>
    <link rel="preload" href="/fonts/CormorantGaramond_400Regular.woff" as="font" type="font/woff" crossOrigin="anonymous"/>
  </head><body>{children}</body></html>
}
