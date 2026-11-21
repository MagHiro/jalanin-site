const secret = process.env.PAYLOAD_SECRET?.trim()
if (!secret || secret.length < 32 || /^(local-development|build-only)/.test(secret)) {
  console.error('Set PAYLOAD_SECRET to a strong random production secret (at least 32 characters).')
  process.exit(1)
}
if (!process.env.DATABASE_URL?.trim()) {
  console.error('Set DATABASE_URL before starting the production app.')
  process.exit(1)
}
