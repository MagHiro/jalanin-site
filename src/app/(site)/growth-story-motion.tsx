'use client'

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function GrowthStoryMotion({ children, className = 'growth-story' }: { children: ReactNode; className?: string }) {
  const section = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const root = section.current
    if (!root) return

    gsap.registerPlugin(ScrollTrigger)
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      for (const item of root.querySelectorAll<HTMLElement>('[data-story-reveal]')) {
        // Don't hide content that is already on screen when hydration runs.
        if (item.getBoundingClientRect().top < window.innerHeight) continue

        const photo = item.dataset.storyReveal === 'photo'
        const reveal = gsap.fromTo(item,
          photo ? { clipPath: 'inset(12% 0 0 0 round 18px)', opacity: 0.25 } : { y: 24, opacity: 0 },
          {
            ...(photo ? { clipPath: 'inset(0% 0 0 0 round 18px)' } : { y: 0 }),
            opacity: 1,
            duration: photo ? 0.95 : 0.7,
            ease: 'power3.out',
            clearProps: 'clipPath,opacity,transform',
            scrollTrigger: { trigger: item, start: 'top 96%', once: true },
          },
        )
        const onFocus = () => reveal.progress(1)
        item.addEventListener('focusin', onFocus, { once: true })
        reveal.eventCallback('onComplete', () => item.removeEventListener('focusin', onFocus))
      }
    })
    return () => motion.revert()
  }, [])

  return <section className={className} ref={section}>{children}</section>
}
