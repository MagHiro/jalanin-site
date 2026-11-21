import { createHash } from 'node:crypto'

export function digest(value: string) {
  return createHash('sha256').update(value).digest('hex')
}

export function formOrigin(configured: string | undefined, development: boolean, host: string | null) {
  try {
    const expected = configured || (development && host ? `http://${host}` : '')
    const url = new URL(expected)
    if (url.origin !== expected) return null
    return url.protocol === 'https:' || (development && url.protocol === 'http:') ? url : null
  } catch {
    return null
  }
}

export function uniqueText(data: FormData, name: string, limit: number) {
  const entries = data.getAll(name)
  const value = entries[0]
  return entries.length === 1 && typeof value === 'string' && value.length <= limit && !value.includes('\0') ? value : null
}

export async function verifyTurnstile(secret: string, token: string, hostname: string) {
  try {
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', body: new URLSearchParams({ secret, response: token }),
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) return 'unavailable'
    const verified = await response.json()
    return verified?.success === true && verified.action === 'form_submit' && verified.hostname === hostname ? 'verified' : 'rejected'
  } catch {
    return 'unavailable'
  }
}
