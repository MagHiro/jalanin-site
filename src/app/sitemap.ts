import config from '@payload-config'
import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.PUBLIC_SITE_ORIGIN || 'https://jalanin.com').replace(/\/$/, '')
  const payload = await getPayload({ config })
  const [pages, posts] = await Promise.all([
    payload.find({ collection: 'pages', depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true } }),
    payload.find({ collection: 'posts', depth: 0, pagination: false, overrideAccess: false, select: { slug: true, updatedAt: true } }),
  ])
  const entries = new Map<string, MetadataRoute.Sitemap[number]>()
  for (const path of ['/', '/privacy']) entries.set(path, { url: `${base}${path}` })
  for (const page of pages.docs) {
    if (!page.slug) continue
    const path = page.slug === 'home' ? '/' : `/${encodeURIComponent(page.slug)}`
    entries.set(path, { url: `${base}${path}`, lastModified: page.updatedAt })
  }
  if (posts.docs.length) entries.set('/posts', { url: `${base}/posts` })
  for (const post of posts.docs) {
    if (!post.slug) continue
    const path = `/posts/${encodeURIComponent(post.slug)}`
    entries.set(path, { url: `${base}${path}`, lastModified: post.updatedAt })
  }
  return [...entries.values()]
}
