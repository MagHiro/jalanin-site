import PublicPage, { generateMetadata as getPageMetadata } from './[slug]/page'
import { siteDescription, siteOrigin } from '../../lib/seo'

export const dynamic = 'force-dynamic'

const home = { params: Promise.resolve({ slug: 'home' }) }

export function generateMetadata() {
  return getPageMetadata(home)
}

export default function HomePage() {
  const url = `${siteOrigin()}/`
  const organisation = `${url}#organisation`
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Organization', '@id': organisation, name: 'Jalanin', legalName: 'Jalanin Pte. Ltd.', url, logo: `${url}email-logo.png` },
      { '@type': 'WebSite', name: 'Jalanin', url, description: siteDescription, inLanguage: 'en', publisher: { '@id': organisation } },
    ],
  }
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
    <PublicPage {...home} />
  </>
}
