import type { EmailAdapter } from 'payload'
import { smtpTransport } from './admin-smtp'
import { loadSmtpSettings } from './smtp-settings-store'

export const payloadSmtp: EmailAdapter = ({ payload }) => ({
  name: 'admin-smtp',
  defaultFromName: 'Jalanin',
  defaultFromAddress: 'business@jalanin.com',
  async sendEmail(message) {
    const settings = await loadSmtpSettings(payload)
    if (!settings) throw new Error('SMTP is not configured.')
    try {
      const transport = await smtpTransport(settings)
      try {
        return await transport.sendMail({ ...message, from: { name: 'Jalanin', address: settings.from } })
      } finally {
        transport.close()
      }
    } catch {
      throw new Error('SMTP delivery failed.')
    }
  },
})
