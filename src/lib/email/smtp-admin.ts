import config from '@payload-config'
import { getPayload } from 'payload'
import { smtpAdminRoutes } from './smtp-admin-routes'
import { loadNotificationRecipient, loadSmtpSettings, saveNotificationRecipient, saveSmtpSettings } from './smtp-settings-store'

export const smtpAdmin = smtpAdminRoutes({
  async admin(request) {
    const payload = await getPayload({ config })
    const { user } = await payload.auth({ headers: request.headers })
    return user?.collection === 'users' ? String(user.id) : null
  },
  load: async () => loadSmtpSettings(await getPayload({ config })),
  save: async (settings) => saveSmtpSettings(await getPayload({ config }), settings),
  loadRecipient: async () => loadNotificationRecipient(await getPayload({ config })),
  saveRecipient: async (email) => saveNotificationRecipient(await getPayload({ config }), email),
  siteUrl: () => process.env.PUBLIC_SITE_ORIGIN,
  adminPath: '/admin/collections/smtp-settings',
})
