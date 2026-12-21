import type { FeatureCardsBlock } from '../../../payload-types'
import { FeatureCardsMotion } from './feature-cards-motion'
import { safeLink } from './safe-link'
import { internshipLink } from './internship-link'

const paths = {
  arrow: 'M7 17 17 7M8 7h9v9',
  donation: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5v10m3-8h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9',
  support: 'M12 11 8 7a2.3 2.3 0 0 1 4-2 2.3 2.3 0 0 1 4 2l-4 4ZM3 16h4l3-2h4a1.5 1.5 0 0 1 0 3h-3m4-1 4-3a1.5 1.5 0 0 1 2 2l-5 5H3',
  volunteer: 'M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 21v-2a6 6 0 0 1 10-4m5-2v8m-4-4h8',
  briefcase: 'M3 7h18v13H3zM8 7V4h8v3M3 12h18m-11 0v2h4v-2',
  calendar: 'M3 5h18v16H3zm0 5h18M7 3v4m10-4v4m-10 7h3m4 0h3m-10 4h3',
  graduation: 'm2 9 10-5 10 5-10 5Zm4 2v6a10 10 0 0 0 12 0v-6m4-2v7',
  passport: 'M5 3h14v18H5zm7 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm-4 4h8m-6 7h4',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

export function FeatureCardsSection({ block, services }: { block: FeatureCardsBlock; services: boolean }) {
  const sharedLink = block.cards.every((card) => card.link.href === block.introLink.href && !card.footerImages?.length)
  const introLink = <a className="feature-cards-link" href={safeLink(block.introLink.href)}>{block.introLink.label}<Icon name="arrow" /></a>

  return (
    <FeatureCardsMotion>
      <div className="feature-cards-inner">
        <div className="feature-cards-intro">
          {block.badge && <span className="feature-cards-badge">{block.badge}</span>}
          <h2>{block.heading}</h2>
          {!sharedLink && introLink}
        </div>
        <ul className={`feature-cards-grid${services ? ' feature-cards-grid-services' : ''}`}>
          {block.cards.map((card, index) => {
            const href = card.link.href === '/internship-programme' ? internshipLink() ?? '/contact-us#contact' : safeLink(card.link.href)
            return (
            <li className="feature-card" key={card.id ?? index}>
              {typeof card.iconImage === 'object' && card.iconImage?.url ? (
                <img className="feature-card-icon-image" src={card.iconImage.url} alt="" width={72} height={72} loading="lazy" />
              ) : <span className="feature-card-icon"><Icon name={card.icon} /></span>}
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              {!sharedLink && <a className="feature-cards-link feature-card-link" href={href}>
                <span className="feature-card-footer">
                  {card.footerImages?.length ? <span className="feature-card-images">
                    {card.footerImages.map((media, i) => typeof media === 'object' && media?.url ? <img key={i} src={media.url} alt={media.alt ?? ''} loading="lazy" /> : null)}
                  </span> : null}
                  {card.link.label}
                </span>
                <span className="site-circle"><Icon name="arrow" /></span>
              </a>}
            </li>
            )
          })}
        </ul>
        {services && <p className="feature-cards-note">Jalanin is not a migration or immigration adviser. We refer you to licensed professionals.</p>}
        {sharedLink && <div className="feature-cards-cta">{introLink}</div>}
      </div>
    </FeatureCardsMotion>
  )
}
