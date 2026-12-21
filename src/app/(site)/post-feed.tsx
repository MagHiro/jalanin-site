import config from '@payload-config'
import { ArrowUpRightIcon } from '@heroicons/react/20/solid'
import Link from 'next/link'
import { getPayload, type Where } from 'payload'
import type { Post } from '../../../payload-types'
import { GrowthStoryMotion } from './growth-story-motion'
import './posts.css'

export const postSorts = {
  newest: ['-publishedAt', '-id'],
  oldest: ['publishedAt', 'id'],
  az: ['title', 'id'],
  za: ['-title', '-id'],
}

export async function getPosts(limit: number, page = 1, { category, query, since, sort = 'newest' }: { category?: number; query?: string; since?: string; sort?: keyof typeof postSorts } = {}) {
  const payload = await getPayload({ config })
  const filters: Where[] = [{ _status: { equals: 'published' } }]
  if (category !== undefined) filters.push({ categories: { contains: category } })
  if (since) filters.push({ publishedAt: { greater_than_equal: since } })
  for (const word of query?.split(/\s+/).slice(0, 12) ?? []) {
    if (word) filters.push({ or: [{ title: { contains: word } }, { 'meta.description': { contains: word } }] })
  }
  return payload.find({ collection: 'posts', where: { and: filters }, sort: postSorts[sort], depth: 1, limit, page, overrideAccess: false, select: { title: true, slug: true, createdAt: true, publishedAt: true, categories: true, meta: true } })
}

export function PostCards({ posts, editorial = false, lead = false }: { posts: Pick<Post, 'id' | 'title' | 'slug' | 'createdAt' | 'publishedAt' | 'categories' | 'meta'>[]; editorial?: boolean; lead?: boolean }) {
  if (!posts.length) return <p className="post-empty">No posts yet.</p>
  const Title = editorial ? 'h3' : 'h2'
  return <ul className={editorial ? 'post-grid post-grid-editorial' : 'post-grid'}>{posts.map((post, index) => {
    const image = post.meta?.image
    const isLead = lead && index === 0
    const date = post.publishedAt || post.createdAt
    const categories = post.categories?.flatMap((category) => typeof category === 'object' ? [category.title] : [])
    return <li key={post.id} className={isLead ? 'post-grid-lead' : undefined} data-story-reveal="copy">
      <Link className="post-card" href={`/posts/${encodeURIComponent(post.slug)}`} aria-label={`Read: ${post.title}`}>
        {typeof image === 'object' && image?.url && <div className={`post-card-media${post.slug === 'internship-portfolio' ? ' post-card-media-top' : ''}`} data-story-reveal={editorial ? 'photo' : undefined}><img src={image.url} alt="" width={image.width ?? undefined} height={image.height ?? undefined} loading={isLead ? 'eager' : 'lazy'} fetchPriority={isLead ? 'high' : undefined} /></div>}
        <div className="post-card-copy">
          {!!categories?.length && <span className="post-card-category">{categories.join(' · ')}</span>}
          <time dateTime={date}>{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(date))}</time>
          <Title>{post.title}</Title>
          {!editorial && post.meta?.description && <p>{post.meta.description}</p>}
          <span className="post-read-more">Read article <span aria-hidden="true">→</span></span>
        </div>
      </Link>
    </li>
  })}</ul>
}

export async function LatestPostsSection({ heading }: { heading: string }) {
  const { docs } = await getPosts(3)
  return <GrowthStoryMotion className="post-section post-section-editorial">
    <div className="post-inner">
      <div className="post-heading" data-story-reveal="copy"><h2>{heading}</h2><Link href="/posts">All posts <ArrowUpRightIcon width={16} height={16} aria-hidden="true" /></Link></div>
      <PostCards posts={docs} editorial />
    </div>
  </GrowthStoryMotion>
}
