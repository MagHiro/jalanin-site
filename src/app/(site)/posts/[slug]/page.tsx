import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import { postPath, publicMetadata } from '../../../../lib/seo'
import { SiteHeader } from '../../site-chrome'
import { GrowthStoryMotion } from '../../growth-story-motion'
import '../../posts.css'
import './article.css'

const getPost = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs: [post] } = await payload.find({ collection: 'posts', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1, depth: 1, overrideAccess: false })
  if (!post?.content) notFound()
  return { ...post, content: post.content }
})

type Props = { params: Promise<{ slug: string }> }

function articleText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  if ('text' in node && typeof node.text === 'string') return node.text
  return 'children' in node && Array.isArray(node.children) ? node.children.map(articleText).join(' ') : ''
}

export async function generateMetadata({ params }: Props) {
  const post = await getPost((await params).slug)
  const image = post.meta?.image
  const excerpt = articleText(post.content.root).replace(/\s+/g, ' ').trim()
  const description = post.meta?.description?.trim() || (excerpt.length > 160 ? `${excerpt.slice(0, 157).trimEnd()}…` : excerpt)
  const metadata = publicMetadata(postPath(post.slug), post.meta?.title?.trim() || `${post.title} | Jalanin`, description, typeof image === 'object' ? image : undefined)
  return { ...metadata, openGraph: { ...metadata.openGraph, type: 'article' as const, publishedTime: post.publishedAt || post.createdAt } }
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).slug)
  const image = post.meta?.image
  const date = post.publishedAt || post.createdAt
  const categories = (post.categories ?? []).flatMap((category) => category && typeof category === 'object' ? [category] : [])
  const words = Array.from(new Intl.Segmenter('en', { granularity: 'word' }).segment(articleText(post.content.root))).filter((part) => part.isWordLike).length
  const minutes = Math.max(1, Math.ceil(words / 220))
  const payload = await getPayload({ config })
  const { docs: morePosts } = await payload.find({
    collection: 'posts', where: { id: { not_equals: post.id }, _status: { equals: 'published' }, ...(categories.length ? { or: categories.map(({ id }) => ({ categories: { contains: id } })) } : {}) },
    sort: ['-publishedAt', '-id'], limit: 2, depth: 0, overrideAccess: false,
    select: { slug: true, title: true },
  })
  return <div className="site-frame">
    <SiteHeader />
    <main className="article-page">
      <article className="article-layout">
        <header className="article-intro article-masthead">
          <div className="article-meta">
            <Link href="/posts"><span aria-hidden="true">←</span> All posts</Link>
            <div><time dateTime={date}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))}</time>
              {words > 0 && <span>{minutes} min read</span>}
            </div>
          </div>
          {categories.length > 0 && <ul className="article-topics" aria-label="Categories">{categories.map(({ id, title, slug }) => <li key={id}><Link href={`/posts?category=${encodeURIComponent(slug)}`}>{title}</Link></li>)}</ul>}
          <h1>{post.title}</h1>
          {post.meta?.description && <p className="article-deck">{post.meta.description}</p>}
        {typeof image === 'object' && image?.url && <figure className="article-cover">
          <img src={image.url} alt={image.alt ?? ''} width={image.width ?? undefined} height={image.height ?? undefined} fetchPriority="high" />
        </figure>}
        </header>
        <div className="article-prose"><RichText data={post.content} /></div>
      </article>
      {morePosts.length > 0 && <GrowthStoryMotion className="article-more">
        <h2>{categories.length ? 'Related posts' : 'More to read'}</h2>
        <ul>{morePosts.map((item) => <li key={item.id} data-story-reveal="copy">
          <Link href={`/posts/${encodeURIComponent(item.slug)}`}><span>{item.title}</span><ArrowUpRightIcon width={16} height={16} aria-hidden="true" /></Link>
        </li>)}</ul>
      </GrowthStoryMotion>}
    </main>
  </div>
}
import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
