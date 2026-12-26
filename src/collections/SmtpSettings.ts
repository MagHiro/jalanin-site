import type { CollectionConfig } from 'payload'

export const SmtpSettings: CollectionConfig = {
  slug: 'smtp-settings',
  labels: { singular: 'SMTP configuration', plural: 'SMTP configuration' },
  admin: {
    components: { views: { list: { Component: '/components/admin/smtp-settings-view' } } },
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, admin: { hidden: true } },
    { name: 'encryptedSettings', type: 'textarea', required: true, admin: { hidden: true }, access: { read: () => false } },
  ],
}
