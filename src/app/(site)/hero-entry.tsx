'use client'

import { gsap } from 'gsap'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function HeroEntry({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const motion = gsap.matchMedia(hero)
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.site-hero-line, .site-hero-second, .site-hero-actions, .site-hero-footer', {
        opacity: 0,
        y: 18,
        duration: 0.65,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'opacity,transform',
      })
    })
    return () => motion.revert()
  }, [])

  return <section ref={hero} className="site-hero">{children}</section>
}
