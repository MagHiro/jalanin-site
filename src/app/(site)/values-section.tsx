'use client'

import { gsap } from 'gsap'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ValuesBlock } from '../../../payload-types'
import { GrowthStoryMotion } from './growth-story-motion'
import './values.css'

export function ValuesSection({ block }: { block: ValuesBlock }) {
  const [selected, setSelected] = useState(0)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const item = block.items[selected] ?? block.items[0]
  const image = item?.image

  useLayoutEffect(() => {
    if (!selected && !panel.current) return
    const target = panel.current
    if (!target || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const context = gsap.context(() => {
      gsap.from(target.querySelectorAll('.values-photo, .values-caption'), {
        opacity: .55, y: 10, duration: .4, stagger: .06, ease: 'power2.out', clearProps: 'opacity,transform',
      })
    }, target)
    return () => context.revert()
  }, [selected])

  if (!item) return null
  return <GrowthStoryMotion className="values-section values-showcase">
    <div className="values-inner">
      <header className="values-intro" data-story-reveal="copy"><h2>{block.heading}</h2><p>{block.description}</p></header>
      <div className="values-choices" role="group" aria-label="Explore Jalanin’s values">
        {block.items.map((value, index) => <button type="button" key={value.id ?? index} aria-controls={id} aria-pressed={index === selected} onClick={() => setSelected(index)}>{value.title}</button>)}
      </div>
      <div id={id} className="values-stage" ref={panel} aria-live="polite">
        {typeof image === 'object' && image?.url && <img className="values-photo" src={image.url} alt={image.alt ?? ''} loading="lazy" width={image.width ?? undefined} height={image.height ?? undefined} />}
        <div className="values-caption"><h3>{item.title}</h3><p>{item.description}</p></div>
      </div>
    </div>
  </GrowthStoryMotion>
}
