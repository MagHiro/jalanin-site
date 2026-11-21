'use client'

import { usePathname } from 'next/navigation'

export function SiteNavigation({ links }: { links: { key: string; href: string; label: string }[] }) {
  const pathname = usePathname()
  const active = links.filter(({ href }) => href.startsWith('/') && !href.includes('#') &&
    (pathname === href || (href !== '/' && pathname?.startsWith(`${href}/`))))
    .sort((a, b) => b.href.length - a.href.length)[0]

  return <nav aria-label="Main navigation">
    {links.map(({ key, href, label }) => <a key={key} href={href} aria-current={key === active?.key ? (pathname === href ? 'page' : 'location') : undefined}>{label}</a>)}
  </nav>
}
