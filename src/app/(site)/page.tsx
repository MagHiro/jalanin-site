import PublicPage, { generateMetadata as getPageMetadata } from './[slug]/page'

export const dynamic = 'force-dynamic'

const home = { params: Promise.resolve({ slug: 'home' }) }

export function generateMetadata() {
  return getPageMetadata(home)
}

export default function HomePage() {
  return PublicPage(home)
}
