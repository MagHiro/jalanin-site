import { button, layout } from './layout'

export const resetSubject = 'Reset your Jalanin admin password'

export function adminReset(token: string) {
  if (!token) throw new Error('Missing password reset token')
  const url = `${process.env.PUBLIC_SITE_ORIGIN || 'http://localhost:3000'}/admin/reset/${encodeURIComponent(token)}`
  const intro = 'We received a request to reset the password for your Jalanin website admin account.'
  const note = 'This link expires in one hour. If you did not request this, ignore this email. Your password will stay the same.'
  return layout('Reset your password', `<p>${intro}</p>${button('Choose a new password', url)}<p>${note}</p>`,
    `${intro}\n\nChoose a new password: ${url}\n\n${note}`, 'Account security')
}
