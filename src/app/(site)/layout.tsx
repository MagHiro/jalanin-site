import type { ReactNode } from 'react'
import '@fontsource-variable/dm-sans'
import './site.css'
import { SiteFooter } from './site-footer'

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body className="site-body">{children}<SiteFooter /></body></html>
}
