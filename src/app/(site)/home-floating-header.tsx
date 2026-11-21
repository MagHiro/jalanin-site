'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export function HomeFloatingHeader({ children }: { children: ReactNode }) {
  const anchor = useRef<HTMLDivElement>(null)
  const [pastHero, setPastHero] = useState(false)

  useEffect(() => {
    const hero = anchor.current?.previousElementSibling
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0)
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  return <div className="home-floating-header" ref={anchor}>
    <div hidden={!pastHero}>{children}</div>
  </div>
}
