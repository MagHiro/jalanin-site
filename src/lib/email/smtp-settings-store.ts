import type { Payload } from 'payload'
import { seal, unseal, type SmtpSettings } from './admin-smtp'

const key = 'outbound'

async function findSettings(payload: Payload, recordKey = key) {
  const { docs } = await payload.find({
    collection: 'smtp-settings', where: { key: { equals: recordKey } }, depth: 0,
    limit: 1, pagination: false, overrideAccess: true,
  })
  return docs[0]
}

export async function loadSmtpSettings(payload: Payload) {
  const row = await findSettings(payload)
  return row ? unseal<SmtpSettings>(row.encryptedSettings, 'settings') : null
}

export async function saveSmtpSettings(payload: Payload, settings: SmtpSettings) {
  await saveRecord(payload, key, seal(settings, 'settings'))
}

const recipientKey = 'notification-recipient'

export async function loadNotificationRecipient(payload: Payload) {
  const row = await findSettings(payload, recipientKey)
  return row ? unseal<string>(row.encryptedSettings, recipientKey) : 'business@jalanin.com'
}

export async function saveNotificationRecipient(payload: Payload, email: string) {
  await saveRecord(payload, recipientKey, seal(email, recipientKey))
}

async function saveRecord(payload: Payload, recordKey: string, encryptedSettings: string) {
  const row = await findSettings(payload, recordKey)
  if (row) {
    await payload.update({ collection: 'smtp-settings', id: row.id, data: { encryptedSettings }, overrideAccess: true })
  } else {
    await payload.create({ collection: 'smtp-settings', data: { key: recordKey, encryptedSettings }, overrideAccess: true })
  }
}
