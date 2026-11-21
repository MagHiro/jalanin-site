'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function FeatureCardsMotion({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const root = section.current
    if (!root) return

    gsap.registerPlugin(ScrollTrigger)
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const items = root.querySelectorAll<HTMLElement>('.feature-cards-intro, .feature-card, .feature-cards-cta')
      const animations = Array.from(items, (item, index) => gsap.from(item, {
        opacity: 0,
        y: 24,
        duration: 0.65,
        delay: item.matches('.feature-card') ? ((index - 1) % 3) * 0.075 : 0,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: item, start: 'top 94%', once: true },
      }))

      // Keep keyboard navigation visible, including when it scrolls to a card.
      const revealFocused = (event: FocusEvent) => {
        animations.forEach((animation, index) => {
          if (event.target instanceof Node && items[index].contains(event.target)) animation.progress(1)
        })
      }
      root.addEventListener('focusin', revealFocused)
      return () => root.removeEventListener('focusin', revealFocused)
    })
    return () => motion.revert()
  }, [])

  return <section ref={section} className="feature-cards">{children}</section>
}
