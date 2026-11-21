import type { GlobalConfig } from 'payload'
import { linkFields } from '../collections/linkFields'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  access: { read: () => true },
  fields: [
    { name: 'navigation', type: 'array', maxRows: 4, fields: linkFields() },
    { name: 'logo', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'phone',
      type: 'text',
      validate: (value: unknown) => !value || (typeof value === 'string' && /^\+?[\d(). -]+$/.test(value)) || 'Enter a phone number.',
    },
    { name: 'donate', type: 'group', fields: linkFields('Donate') },
  ],
}
