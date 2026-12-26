import config from '@payload-config'
import Image from 'next/image'
import { getPayload } from 'payload'
import type { HeroBlock, Media } from '../../../payload-types'
import { HeroEntry } from './hero-entry'
import { SiteNavigation } from './site-navigation'
import { safeLink } from './safe-link'
import { internshipLink } from './internship-link'
import { HeaderOffset } from './header-offset'

function Icon({ type }: { type: 'phone' }) {
  const paths = {
    phone: 'M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z',
  }
  return <span className="site-circle"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[type]} /></svg></span>
}

function image(media: Media | number | null | undefined, alt: string) {
  if (!media || typeof media !== 'object' || !media.url) return null
  return <img src={media.url} alt={media.alt || alt} width={media.width ?? undefined} height={media.height ?? undefined} />
}

export async function SiteHeader({ home = false }: { home?: boolean }) {
  const payload = await getPayload({ config })
  const header = await payload.findGlobal({ slug: 'header', depth: 1, overrideAccess: false })
  if (!header.id) return null
  const logo = typeof header.logo === 'object' ? header.logo : null

  return (
    <header className={`site-header${home ? '' : ' site-header-inner'}`}>
      {!home && <HeaderOffset />}
      <a className="site-logo" href="/" aria-label="Jalanin home">
        {logo?.url && logo.width && logo.height ? <Image
          src={logo.url}
          alt={logo.alt || 'Jalanin'}
          width={logo.width}
          height={logo.height}
          sizes="(max-width: 800px) 132px, 168px"
          quality={100}
          loading="eager"
          unoptimized={!logo.url.startsWith('/api/media/file/')}
        /> : image(logo, 'Jalanin') || 'Jalanin'}
      </a>
      <SiteNavigation links={header.navigation?.flatMap((link, index) => {
        const internship = link.href === '/internship-programme' || /^internship program(?:me)?$/i.test(link.label.trim())
        const href = internship ? internshipLink() : safeLink(link.href)
        return href ? [{
        key: link.id ?? `${link.href}-${index}`,
        href: href === '/post' ? '/posts' : !home && href.startsWith('#') ? `/${href}` : href,
        label: internship ? 'Internship Programme' : /^\/posts?\/?$/.test(href) ? 'Journal' : link.label,
        }] : []
      }) ?? []} />
      <div className="site-header-actions">
        {header.phone && <a href={`tel:${header.phone.replace(/[^\d+]/g, '')}`} aria-label="Call us"><Icon type="phone" /></a>}
        <a className="site-pill site-header-contact" href={safeLink(!home && header.donate.href.startsWith('#') && header.donate.href !== '#page-end' ? `/${header.donate.href}` : header.donate.href)}>
          {header.donate.label}<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </a>
      </div>
    </header>
  )
}

export function HeroSection({ block, home }: { block: HeroBlock; home: boolean }) {
  const slides = block.rotatingImages?.flatMap(({ image }) =>
    typeof image === 'object' && image?.url ? [image.url] : [],
  ) ?? []
  const partners = block.partners?.map((partner) => (
    <li key={partner.id ?? partner.name}>{image(partner.logo, partner.name) || partner.name}</li>
  ))
  const moving = home && (partners?.length ?? 0) > 1
  return (
    <HeroEntry>
      <h1>
        <span className="site-hero-line">
          <span>{block.beforeImage}</span>{' '}
          <span className="site-hero-photo" aria-hidden={slides.length ? true : undefined}>
            {slides.length ? (
              <span className="site-hero-slides" data-count={slides.length}>
                {slides.map((url, index) => <img key={`${index}-${url}`} src={url} alt="" />)}
              </span>
            ) : image(block.image, '')}
          </span>{' '}
          <span>{block.afterImage}</span>
        </span>{' '}
        <span className="site-hero-second">{block.secondLine}</span>
      </h1>
      <div className={`site-hero-actions${home ? ' site-hero-actions-single' : ''}`}>
        <a className="site-pill site-pill-primary" href={home ? '/contact-us#contact' : safeLink(block.donate.href)}>{home ? 'Connect with us' : block.donate.label}</a>
        {!home && <a className="site-pill" href={safeLink(block.help.href)}>{block.help.label}</a>}
      </div>
      {!!partners?.length && <div className="site-hero-footer">
        {moving ? (
          <div className="site-partners-carousel">
            <div className="site-partners-window" tabIndex={0} aria-label="Partner logos">
              <div className="site-partners-track">
                <ul className="site-partners" aria-label="Partners">{partners}</ul>
                <ul className="site-partners" aria-hidden="true">{partners}</ul>
              </div>
            </div>
          </div>
        ) : <ul className="site-partners" aria-label="Partners">{partners}</ul>}
      </div>}
    </HeroEntry>
  )
}
