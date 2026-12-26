import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  const base = (process.env.PUBLIC_SITE_ORIGIN || 'https://jalanin.com').replace(/\/$/, '')
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/auth'] },
    sitemap: `${base}/sitemap.xml`,
  }
}
