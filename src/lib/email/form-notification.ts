import type { CollectionAfterChangeHook } from 'payload'
import type { FormSubmission } from '../../../payload-types'
import { loadNotificationRecipient } from './smtp-settings-store'
import { details, esc, layout } from './layout'

export function formNotification(title: string, id: number, fields: FormSubmission['submissionData']) {
  const rows: [string, string][] = (fields ?? []).map(({ field, value }) => [field, value || '—'])
  const intro = `A new submission was received for ${title}.`
  return {
    subject: `New website form submission — ${title.replace(/[\r\n]+/g, ' ')}`,
    ...layout('New form submission', `<p>${esc(intro)}<br>Submission reference: <strong>${id}</strong></p>${details(rows)}`,
      [intro, `Submission reference: ${id}`, '', ...rows.map(([field, value]) => `${field}: ${value}`)].join('\n'), 'Website notifications'),
  }
}

export const notifyFormSubmission: CollectionAfterChangeHook<FormSubmission> = async ({ doc, operation, req }) => {
  if (operation !== 'create') return
  const { payload } = req
  try {
    const form = typeof doc.form === 'object' ? doc.form : await payload.findByID({
      collection: 'forms', id: doc.form, depth: 0, req, overrideAccess: true,
    })
    await payload.sendEmail({
      ...formNotification(form.title, doc.id, doc.submissionData),
      to: await loadNotificationRecipient(payload),
    })
  } catch {
    payload.logger.error(`Could not send the default notification for form submission ${doc.id}.`)
  }
}
