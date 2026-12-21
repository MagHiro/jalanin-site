import config from '@payload-config'
import { getPayload } from 'payload'
import { footerDefaults } from '../../globals/Footer'
import './site-footer.css'

export async function SiteFooter() {
  const payload = await getPayload({ config })
  const footer = await payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: false })

  return (
    <footer id="page-end" className="site-footer" aria-labelledby="footer-heading">
      <div className="site-footer-callout">
        <div className="site-footer-inner site-footer-grid">
          <h2 id="footer-heading">{footer.heading || footerDefaults.heading}</h2>
          <div className="site-footer-contact">
            <p lang="id">{footer.tagline || footerDefaults.tagline}</p>
            <a className="site-footer-cta" href="/contact-us#contact">
              {footer.contactLabel || footerDefaults.contactLabel}
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
            </a>
          </div>
        </div>
      </div>
      <div className="site-footer-inner site-footer-base">
        <small className="site-footer-copyright">© {new Date().getUTCFullYear()} Jalanin Pte. Ltd.</small>
        <nav aria-label="Legal" className="site-footer-legal"><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a></nav>
      </div>
    </footer>
  )
}
