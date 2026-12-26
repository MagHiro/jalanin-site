import type { EmailAdapter } from 'payload'
import { convert } from 'html-to-text'
import { logo } from './layout'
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
        const html = typeof message.html === 'string' ? message.html : ''
        return await transport.sendMail({
          ...message, from: { name: 'Jalanin', address: settings.from },
          text: message.text || convert(html, { wordwrap: false, selectors: [{ selector: 'img', format: 'skip' }] }),
          attachments: [...(message.attachments ?? []), ...(html.includes(`cid:${logo.cid}`) ? [logo] : [])],
          headers: { ...message.headers, 'Auto-Submitted': 'auto-generated', 'X-Auto-Response-Suppress': 'All' },
        })
      } finally {
        transport.close()
      }
    } catch {
      throw new Error('SMTP delivery failed.')
    }
  },
})
