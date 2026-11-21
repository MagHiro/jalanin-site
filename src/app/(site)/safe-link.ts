export function safeLink(input: string): string | undefined {
  const value = input.trim()
  if (!value || /[\x00-\x20\x7f\\]/.test(value)) return undefined
  if (value.startsWith('#') || (value.startsWith('/') && !value.startsWith('//'))) return value
  try {
    const url = new URL(value)
    if (/^https?:\/\//i.test(value) && !url.username && !url.password) return url.href
    if (/^(mailto|tel):[^/?#]+$/i.test(value)) return value
  } catch { /* Ignore invalid CMS links. */ }
}
