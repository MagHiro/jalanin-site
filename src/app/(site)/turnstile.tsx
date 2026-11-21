'use client'

import Script from 'next/script'
import { useEffect, useRef, useState } from 'react'

type Widget = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}

export function Turnstile({ siteKey, onToken }: { siteKey: string; onToken: (token: string) => void }) {
  const container = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(false)

  useEffect(() => {
    const api = (window as Window & { turnstile?: Widget }).turnstile
    if (!ready || !api || !container.current) return
    let active = true
    const clear = () => { if (active) onToken('') }
    try {
      const id = api.render(container.current, {
        sitekey: siteKey, action: 'form_submit', size: container.current.clientWidth < 300 ? 'compact' : 'flexible', 'response-field': false,
        callback: (token: string) => { if (active) { setError(false); onToken(token) } },
        'expired-callback': clear,
        'timeout-callback': clear,
        'error-callback': () => { if (active) { clear(); setError(true) } },
      })
      return () => { active = false; api.remove(id) }
    } catch {
      active = false
      onToken('')
      setError(true)
    }
  }, [ready, siteKey, onToken])

  return <div className="form-turnstile">
    <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onReady={() => setReady(true)} onError={() => setError(true)} />
    <div ref={container} />
    {error && <p role="status">Verification couldn’t load or complete. If it doesn’t retry, reload the page or email us directly.</p>}
    <noscript>Enable JavaScript to verify and send this form, or email us directly.</noscript>
  </div>
}
