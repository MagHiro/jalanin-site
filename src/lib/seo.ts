import type { Metadata } from 'next'

export function siteOrigin() {
  return new URL(process.env.PUBLIC_SITE_ORIGIN || 'https://jalanin.com').origin
}

export function pagePath(slug: string) {
  return slug === 'home' ? '/' : `/${encodeURIComponent(slug)}`
}

export function postPath(slug: string) {
  return `/posts/${encodeURIComponent(slug)}`
}

export const siteDescription = 'Jalanin helps students gain international experience through internships and immersion programmes, and works with schools and businesses on partnerships across Southeast Asia.'

type ShareImage = { url?: string | null; alt?: string | null; width?: number | null; height?: number | null }

export function publicMetadata(path: string, title: string, description?: string, image?: ShareImage | null): Metadata {
  const url = new URL(path, siteOrigin()).href
  const images = image?.url
    ? [{ url: new URL(image.url, siteOrigin()).href, alt: image.alt || title, width: image.width ?? undefined, height: image.height ?? undefined }]
    : [{ url: new URL('/email-logo.png', siteOrigin()).href, alt: 'Jalanin', width: 360, height: 123 }]
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: 'Jalanin', locale: 'en_SG', url, title, description, images },
    twitter: { card: image?.url ? 'summary_large_image' : 'summary', title, description, images },
  }
}
