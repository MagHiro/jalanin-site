import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import { cache } from 'react'
import type {} from '../../../../payload-types'
import { HeroSection, SiteHeader } from '../site-chrome'
import { HomeFloatingHeader } from '../home-floating-header'
import { ValuesSection } from '../values-section'
import { FeatureCardsSection } from '../feature-cards'
import { GrowthStorySection } from '../growth-story'
import { LatestPostsSection } from '../post-feed'
import { FormEmbed } from '../form-embed'
import { pagePath, publicMetadata, siteDescription } from '../../../lib/seo'

type Props = { params: Promise<{ slug: string }> }

const getPage = cache(async (slug: string) => {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
  })
  return docs[0] ?? notFound()
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug)
  const hero = page.layout?.find((block) => block.blockType === 'hero')
  const form = page.layout?.find((block) => block.blockType === 'formEmbed')
  const image = page.meta?.image
  return publicMetadata(
    pagePath(page.slug),
    page.meta?.title?.trim() || (page.slug === 'home' ? 'Jalanin | Internships, Immersion Programmes and Partnerships' : `${page.title} | Jalanin`),
    page.meta?.description?.trim() || (page.slug === 'home' ? siteDescription : form?.description?.trim() || undefined),
    typeof image === 'object' && image?.url ? image : typeof hero?.image === 'object' ? hero.image : undefined,
  )
}

export default async function PublicPage({ params }: Props) {
  const page = await getPage((await params).slug)
  const home = page.slug === 'home'
  const contact = page.slug === 'contact-us'
  const servicesIndex = home ? page.layout?.findIndex((block) => block.blockType === 'featureCards') : -1
  const contactIndex = contact ? page.layout?.findIndex((block) => block.blockType === 'formEmbed') : -1

  return (
    <div className="site-frame">
    {!home && <SiteHeader />}
    <main>
      <div className={page.layout?.[0]?.blockType === 'hero' ? 'site-first-screen' : undefined}>
        {home && <SiteHeader home />}
        {page.layout?.[0]?.blockType === 'hero' && (
          <div id="section-0"><HeroSection block={page.layout[0]} home={home} /></div>
        )}
      </div>
      {home && page.layout?.[0]?.blockType === 'hero' && (
        <HomeFloatingHeader><SiteHeader /></HomeFloatingHeader>
      )}
      {page.layout?.map((block, index) => {
        if (index === 0 && block.blockType === 'hero') return null
        const key = block.id ?? index
        return (
          <div key={key} id={`section-${index}`} className={block.blockType === 'richText' || block.blockType === 'image' ? 'site-content-block' : undefined}>
            {index === servicesIndex && <div id="services" />}
            {index === contactIndex && <div id="contact" />}
            {block.blockType === 'hero' ? <HeroSection block={block} home={home} /> :
              block.blockType === 'featureCards' ? <FeatureCardsSection block={block} services={index === servicesIndex} /> :
              block.blockType === 'growthStory' ? <GrowthStorySection block={block} /> :
              block.blockType === 'latestPosts' ? <LatestPostsSection heading={block.heading} /> :
              block.blockType === 'values' ? <ValuesSection block={block} /> :
              block.blockType === 'formEmbed' ? <FormEmbed block={block} primary={index === 0} contact={contact} /> :
              block.blockType === 'richText' ? <RichText data={block.content} /> :
              typeof block.image === 'object' && block.image?.url && (
                <figure>
                  <img src={block.image.url} alt={block.image.alt ?? ''} width={block.image.width ?? undefined} height={block.image.height ?? undefined} loading={index === 0 ? 'eager' : 'lazy'} />
                  {block.caption && <figcaption>{block.caption}</figcaption>}
                </figure>
              )}
          </div>
        )
      })}
    </main>
    </div>
  )
}
