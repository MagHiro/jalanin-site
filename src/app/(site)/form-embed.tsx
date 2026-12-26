import config from '@payload-config'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getPayload } from 'payload'
import { headers } from 'next/headers'
import type { Form, FormEmbedBlock } from '../../../payload-types'
import { EmbeddedForm, type FormState } from './embedded-form'
import { GrowthStoryMotion } from './growth-story-motion'
import { EnvelopeIcon } from '@heroicons/react/24/outline'
import { footerDefaults } from '../../globals/Footer'
import { countryOptions } from '../../collections/country-options'
import { digest, formOrigin, uniqueText, verifyTurnstile } from './form-security'
import './form-embed.css'

function getFields(form: Form, contact: boolean) {
  const fields = form.fields ?? []
  const supported = fields.filter((field) => field.blockType === 'text' || field.blockType === 'email' || field.blockType === 'textarea' || field.blockType === 'select' || field.blockType === 'country')
  return supported.length && supported.length <= 24 && supported.length === fields.length &&
    new Set(supported.map(({ name }) => name)).size === supported.length && supported.every(({ name }) => name && name !== '_website' && (!contact || name !== 'privacyConsent'))
    ? supported.map((field) => contact && field.blockType === 'country' ? { ...field, label: 'Country', required: false } : field) : null
}

export async function FormEmbed({ block, primary, contact }: { block: FormEmbedBlock; primary: boolean; contact: boolean }) {
  const payload = await getPayload({ config })
  const formID = typeof block.form === 'object' ? block.form?.id : block.form
  const [form, footer] = await Promise.all([
    formID ? payload.findByID({ collection: 'forms', id: formID, depth: 0, disableErrors: true }) : null,
    payload.findGlobal({ slug: 'footer', depth: 0, overrideAccess: false }),
  ])
  const Heading = primary ? 'h1' : 'h2'
  const fields = form && getFields(form, contact)
  const contactEmail = footer.contactEmail || footerDefaults.contactEmail
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim()
  const development = process.env.NODE_ENV === 'development'
  const configuredOrigin = process.env.PUBLIC_SITE_ORIGIN?.trim()
  const ready = Boolean(siteKey && process.env.TURNSTILE_SECRET_KEY?.trim() &&
    (development && !configuredOrigin || formOrigin(configuredOrigin, development, null)))
  const revision = form && fields ? digest(JSON.stringify([form.updatedAt, fields])) : null

  async function submit(_previous: FormState, data: FormData): Promise<FormState> {
    'use server'
    try {
      const requestHeaders = await headers()
      const origin = formOrigin(process.env.PUBLIC_SITE_ORIGIN?.trim(), process.env.NODE_ENV === 'development', requestHeaders.get('host'))
      if (!origin || requestHeaders.get('origin') !== origin.origin) return { error: 'Open this form directly on our website and try again.' }
      if (!formID || !revision) return { error: 'This form is unavailable.' }
      const secret = process.env.TURNSTILE_SECRET_KEY?.trim()
      const token = uniqueText(data, 'cf-turnstile-response', 2048)
      if (!secret) return { error: 'Verification is unavailable. Please email us instead.' }
      if (!token || /\s/.test(token)) return { error: 'Complete the verification and try again.' }
      if (uniqueText(data, '_website', 0) !== '') return { error: 'Reload the form and try again.' }
      const cms = await getPayload({ config })
      const loadForm = () => cms.findByID({ collection: 'forms', id: formID, depth: 0, disableErrors: true })
      const current = await loadForm()
      const currentFields = current && getFields(current, contact)
      const changed = { error: 'This form changed. Reload the page and try again.' }
      if (!currentFields || digest(JSON.stringify([current.updatedAt, currentFields])) !== revision) return changed
      const expectedKeys = new Set(['_website', 'cf-turnstile-response', ...currentFields.map((_, index) => `field-${index}`)])
      if (contact) expectedKeys.add('privacyConsent')
      for (const key of data.keys()) {
        if (!expectedKeys.has(key) && !key.startsWith('$ACTION_')) return { error: 'Reload the form and try again.' }
      }
      const submissionData: { field: string; value: string }[] = []
      if (contact) {
        if (uniqueText(data, 'privacyConsent', 3) !== 'yes') return { error: 'Agree to the Privacy Policy before sending your enquiry.' }
        submissionData.push({ field: 'privacyConsent', value: 'yes' })
      }
      for (const [index, field] of currentFields.entries()) {
        const entry = uniqueText(data, `field-${index}`, field.blockType === 'textarea' ? 5000 : field.name === 'phone' && field.blockType === 'text' ? 32 : 254)
        const value = entry?.trim() ?? ''
        if (entry === null || (!value && field.required) ||
          (value && field.blockType === 'email' && !/^[^\s@\x00-\x1f\x7f]+@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f]+$/.test(value)) ||
          (value && field.blockType === 'text' && field.name === 'phone' && (!/^\+?[\d(). -]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, '')))) ||
          (value && field.blockType === 'country' && !countryOptions.some((option) => option.value === value)) ||
          (value && field.blockType === 'select' && !field.options?.some((option) => option.value === value))) {
          return { error: `Check ${field.label || field.name} and try again.`, field: index }
        }
        if (value) submissionData.push({ field: field.name, value })
      }
      const verification = await verifyTurnstile(secret, token, origin.hostname)
      if (verification === 'unavailable') return { error: 'Verification is unavailable. Please try again or email us directly.' }
      if (verification !== 'verified') return { error: 'Verification failed or expired. Please try again.' }
      const latest = await loadForm()
      if (!latest || digest(JSON.stringify([latest.updatedAt, getFields(latest, contact)])) !== revision) return changed
      // The database, not a process-local check, arbitrates concurrent writes.
      await cms.create({ collection: 'form-submissions', overrideAccess: true, data: { form: formID, submissionData, receiptKey: digest(token) } })
      return { sent: true }
    } catch {
      return { error: 'Your message couldn’t be sent. Please try again or email us directly.' }
    }
  }

  return <GrowthStoryMotion className="form-embed">
    <div className="form-embed-inner">
      <header className="form-embed-intro" data-story-reveal="copy">
        <Heading>{block.heading}</Heading>
        {block.description && <p>{block.description}</p>}
        <a href={`mailto:${contactEmail}`}><EnvelopeIcon width={22} height={22} aria-hidden="true" />{contactEmail}</a>
        <svg className="form-embed-illustration" aria-hidden="true" viewBox="0 0 320 170" fill="none">
          <path d="M-8 147C48 147 102 169 148 140S188 71 214 61" stroke="currentColor" strokeDasharray="4 7" />
          <circle cx="84" cy="124" r="3" fill="currentColor" />
          <circle cx="160" cy="75" r="2" fill="currentColor" />
          <path d="m209 65 90-44-26 83-22-31-25 13 5-24 68-41m-68 41 20 11" fill="#253e76" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </header>
      <div className="form-embed-panel" data-story-reveal="copy">
        {fields && form && siteKey && ready ? <EmbeddedForm contact={contact} siteKey={siteKey} action={submit} label={form.submitButtonLabel || 'Send message'} confirmation={form.confirmationMessage ? <RichText data={form.confirmationMessage} /> : undefined} fields={fields.map((field) => ({
          label: field.label || field.name, type: field.blockType === 'country' ? 'select' : field.blockType === 'text' && field.name === 'phone' ? 'tel' : field.blockType, required: Boolean(field.required),
          width: field.width ?? 100, options: field.blockType === 'country' ? countryOptions : field.blockType === 'select' ? field.options?.map(({ label, value }) => ({ label, value })) : undefined,
        }))} /> : <p>This form is unavailable. Please email us instead.</p>}
      </div>
    </div>
  </GrowthStoryMotion>
}
