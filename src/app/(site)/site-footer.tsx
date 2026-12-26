import config from '@payload-config'
import { getPayload } from 'payload'
import { footerDefaults } from '../../globals/Footer'
import { ArrowRightIcon, ArrowUpRightIcon } from '@heroicons/react/24/outline'
import { internshipLink } from './internship-link'
import { safeLink } from './safe-link'
import './site-footer.css'

export async function SiteFooter() {
  const payload = await getPayload({ config })
  const [footer, header] = await Promise.all([
    payload.findGlobal({ slug: 'footer', depth: 1, overrideAccess: false }),
    payload.findGlobal({ slug: 'header', depth: 1, overrideAccess: false }),
  ])
  const logo = typeof footer.logo === 'object' && footer.logo?.url ? footer.logo : header.logo
  const programme = internshipLink()
  const explore = footer.navigation ?? footerDefaults.navigation

  return (
    <footer id="page-end" className="site-footer" aria-labelledby="footer-heading">
      <div className="site-footer-inner site-footer-invitation">
        <div>
          <p className="site-footer-kicker">{footer.kicker ?? footerDefaults.kicker}</p>
          <h2 id="footer-heading">{footer.heading || footerDefaults.heading}</h2>
        </div>
        <a className="site-footer-cta" href="/contact-us#contact">
          {footer.contactLabel || footerDefaults.contactLabel}<ArrowRightIcon aria-hidden="true" width={19} />
        </a>
      </div>
      <div className="site-footer-inner site-footer-content">
        <div className="site-footer-brand">
          <a className="site-footer-logo" href="/" aria-label="Jalanin home">
            {typeof logo === 'object' && logo?.url ? <img src={logo.url} alt={logo.alt || 'Jalanin'} width={logo.width ?? undefined} height={logo.height ?? undefined} /> : 'Jalanin'}
          </a>
          <p>{footer.tagline || footerDefaults.tagline}</p>
          <a href={`mailto:${footer.contactEmail || footerDefaults.contactEmail}`}>{footer.contactEmail || footerDefaults.contactEmail}</a>
        </div>
        <nav aria-label="Explore">
          <p>Explore</p>
          <ul>
            {explore.map((link, index) => {
              const href = safeLink(link.href)
              return href && <li key={`${href}-${index}`}><a href={href}>{link.label}<ArrowRightIcon aria-hidden="true" width={14} /></a></li>
            })}
          </ul>
        </nav>
        <nav aria-label="Legal">
          <p>Information</p>
          <ul>
            <li><a href="/privacy">Privacy Policy<ArrowRightIcon aria-hidden="true" width={14} /></a></li>
            <li><a href="/terms">Terms of Service<ArrowRightIcon aria-hidden="true" width={14} /></a></li>
          </ul>
        </nav>
      </div>
      <div className="site-footer-inner site-footer-base">
        <small className="site-footer-copyright">© {new Date().getUTCFullYear()} Jalanin Pte. Ltd.</small>
        {programme && <a className="site-footer-programme" href={programme}>
          <span><small>Internships</small>Jalanin Internship Programme</span>
          <span className="site-footer-programme-icon"><ArrowUpRightIcon aria-hidden="true" width={18} /></span>
        </a>}
      </div>
    </footer>
  )
}
