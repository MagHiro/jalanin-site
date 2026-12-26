import type { Payload } from 'payload'
import { seal, unseal, type SmtpSettings } from './admin-smtp'

const key = 'outbound'

async function findSettings(payload: Payload) {
  const { docs } = await payload.find({
    collection: 'smtp-settings', where: { key: { equals: key } }, depth: 0,
    limit: 1, pagination: false, overrideAccess: true,
  })
  return docs[0]
}

export async function loadSmtpSettings(payload: Payload) {
  const row = await findSettings(payload)
  return row ? unseal<SmtpSettings>(row.encryptedSettings, 'settings') : null
}

export async function saveSmtpSettings(payload: Payload, settings: SmtpSettings) {
  const encryptedSettings = seal(settings, 'settings')
  const row = await findSettings(payload)
  if (row) {
    await payload.update({ collection: 'smtp-settings', id: row.id, data: { encryptedSettings }, overrideAccess: true })
  } else {
    await payload.create({ collection: 'smtp-settings', data: { key, encryptedSettings }, overrideAccess: true })
  }
}
