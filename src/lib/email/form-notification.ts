import type { CollectionAfterChangeHook } from 'payload'
import type { FormSubmission } from '../../../payload-types'
import { loadNotificationRecipient } from './smtp-settings-store'

export function formNotification(title: string, id: number, fields: FormSubmission['submissionData']) {
  return {
    subject: `New website form submission — ${title.replace(/[\r\n]+/g, ' ')}`,
    text: [
      `A new submission was received for ${title}.`,
      `Submission reference: ${id}`,
      '',
      ...(fields ?? []).map(({ field, value }) => `${field}: ${value || '—'}`),
    ].join('\n'),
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
