'use client'

import { useEffect, useRef } from 'react'

export function HeaderOffset() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const header = marker.current?.parentElement
    if (!header) return
    const page = document.documentElement
    const observer = new ResizeObserver(() => {
      const height = header.offsetHeight
      // The homepage header is hidden until the hero has left the viewport.
      if (height) page.style.setProperty('--site-header-offset', `${height + 24}px`)
    })
    observer.observe(header)
    return () => {
      observer.disconnect()
      page.style.removeProperty('--site-header-offset')
    }
  }, [])
  return <span ref={marker} hidden />
}
