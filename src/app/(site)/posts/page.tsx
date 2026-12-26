import Link from 'next/link'
import config from '@payload-config'
import { getPayload } from 'payload'
import { notFound } from 'next/navigation'
import { getPosts, PostCards } from '../post-feed'
import { SiteHeader } from '../site-chrome'
import { publicMetadata } from '../../../lib/seo'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export async function generateMetadata({ searchParams }: Props) {
  const { page, category, q, period, sort } = await searchParams
  const variant = Boolean(category || q || period || (sort && sort !== 'newest') || (page && page !== '1'))
  const index = !variant && (await getPosts(1)).totalDocs > 0
  return {
    ...publicMetadata('/posts', 'The Jalanin Journal', 'Read stories and updates from Jalanin about international internships, immersion programmes and partnerships.'),
    robots: { index, follow: true },
  }
}

export default async function PostsPage({ searchParams }: Props) {
  const { page, category, q, period: rawPeriod, sort: rawSort } = await searchParams
  const query = typeof q === 'string' ? q.trim().slice(0, 120) : ''
  const period = rawPeriod === '30' || rawPeriod === '365' ? rawPeriod : ''
  const sort = rawSort === 'oldest' || rawSort === 'az' || rawSort === 'za' ? rawSort : 'newest'
  const since = period ? new Date(Date.now() - Number(period) * 86_400_000).toISOString() : undefined
  const payload = await getPayload({ config })
  const { docs: topics } = await payload.find({ collection: 'categories', sort: 'title', pagination: false, depth: 0, overrideAccess: false, select: { title: true, slug: true } })
  const topic = typeof category === 'string' && category ? topics.find((item) => item.slug === category) ?? notFound() : undefined
  const filters = { ...(topic ? { category: topic.slug } : {}), ...(query ? { q: query } : {}), ...(period ? { period } : {}), ...(sort !== 'newest' ? { sort } : {}) }
  const filtered = Boolean(topic || query || period)
  const changed = filtered || sort !== 'newest'
  const pageHref = (n: number) => `/posts?${new URLSearchParams({ ...filters, page: String(n) })}`
  const number = typeof page === 'string' && /^\d{1,4}$/.test(page) ? Number(page) : 1
  if (number > 1000) notFound()
  const current = Math.max(1, number)
  const { docs, hasPrevPage, hasNextPage, totalPages, totalDocs } = await getPosts(9, current, { category: topic?.id, query, since, sort })
  return <div className="site-frame post-archive-frame">
    <SiteHeader />
    <main className="post-section post-archive">
      <div className="post-masthead">
        <form key={JSON.stringify(filters)} className="post-filters post-inner" action="/posts" method="get">
          <div className="post-masthead-top">
          <h1>The Jalanin Journal<span aria-hidden="true">.</span></h1>
          <div className="post-masthead-search" role="search" aria-label="Find posts">
          <label className="post-filter-search">Search posts
            <span className="post-search-input">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" strokeLinecap="round" /></svg>
              <input type="search" name="q" placeholder="Search by keyword" defaultValue={query} maxLength={120} />
            </span>
          </label>
          <button type="submit">Search</button>
          </div>
          </div>
          <div className="post-masthead-controls">
          {topics.length > 0 && <label>Category
            <select name="category" defaultValue={topic?.slug ?? ''}>
              <option value="">All categories</option>
              {topics.map((item) => <option key={item.id} value={item.slug}>{item.title}</option>)}
            </select>
          </label>}
          <label>Date
            <select name="period" defaultValue={period}>
              <option value="">Any time</option><option value="30">Past 30 days</option><option value="365">Past year</option>
            </select>
          </label>
          <label>Sort by
            <select name="sort" defaultValue={sort}>
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="az">Title A–Z</option><option value="za">Title Z–A</option>
            </select>
          </label>
          <button type="submit">Apply filters</button>
          </div>
        </form>
      </div>
      <div className="post-archive-results"><div className="post-inner">
        <div className="post-filter-summary">
          <span>{totalDocs} {totalDocs === 1 ? 'post' : 'posts'}{query && <> matching <strong>“{query}”</strong></>}</span>
          {changed && <Link href="/posts">Reset all</Link>}
        </div>
      {!docs.length ? <p className="post-empty">No posts match. Try a different keyword or broaden your filters.</p> : <PostCards posts={docs} lead={current === 1 && !changed} />}
      {(hasPrevPage || hasNextPage) && <nav className="post-pagination" aria-label="Posts pages">
        {hasPrevPage && <Link href={pageHref(Math.max(1, Math.min(current - 1, totalPages)))}>Previous page</Link>}
        {hasNextPage && <Link href={pageHref(current + 1)}>Next page</Link>}
      </nav>}
      </div></div>
    </main>
  </div>
}
