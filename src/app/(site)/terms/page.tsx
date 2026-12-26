import { SiteHeader } from '../site-chrome'

export const metadata = { title: 'Terms of Service', robots: { index: false, follow: true } }
export const dynamic = 'force-dynamic'

export default function TermsPage() {
  return <div className="site-frame">
    <SiteHeader />
    <main className="site-legal">
      <p role="note">Draft — pending approval.</p>
      <h1>Terms of Service</h1>
      <p>These draft terms describe how students, schools, host companies and other partners use the Jalanin Pte. Ltd. website and internship platform.</p>
      <h2>Enquiries and applications</h2>
      <p>Please provide accurate information and only submit material you have permission to share. A website enquiry or an internship application does not confirm a placement or engagement. We use the details you send us to respond and assess your request as described in our <a href="/privacy">Privacy Policy</a>.</p>
      <h2>Placement and partnership arrangements</h2>
      <p>Each quotation sets out the terms for the specific placement. Reply by email to accept or decline. The applicable agreement sets out the services, obligations and any fees for each placement or engagement. The sites do not take payment.</p>
      <h2>Referrals</h2>
      <p>Jalanin is not a migration or immigration adviser. We refer you to licensed professionals. Any advice you receive is provided by the professional under their own terms.</p>
      <p><a href="/contact-us#contact">Contact us</a> with questions about these terms or a planned engagement.</p>
    </main>
  </div>
}
