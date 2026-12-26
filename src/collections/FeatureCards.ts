import type { Block } from 'payload'
import { linkFields } from './linkFields'

export const FeatureCards: Block = {
  slug: 'featureCards',
  interfaceName: 'FeatureCardsBlock',
  labels: { singular: 'Feature Cards', plural: 'Feature Cards' },
  fields: [
    { name: 'badge', type: 'text', defaultValue: 'What We Do' },
    { name: 'heading', type: 'text', required: true, defaultValue: 'Providing Hope And Help During Challenging Times' },
    { name: 'introLink', type: 'group', fields: linkFields('Learn more') },
    {
      name: 'cards', type: 'array', minRows: 3, maxRows: 6, required: true,
      fields: [
        { name: 'icon', type: 'select', required: true, defaultValue: 'support', options: ['donation', 'support', 'volunteer', 'briefcase', 'calendar', 'graduation', 'passport'] },
        { name: 'iconImage', type: 'upload', relationTo: 'media', admin: { description: 'Display frame: 1:1 (square). The icon scales to fit without cropping.' } },
        { name: 'title', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        {
          name: 'footerImages', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 3,
          admin: { description: 'Display frame: 1:1 (square), cropped to a circle. Keep the subject centred.' },
        },
        { name: 'link', type: 'group', fields: linkFields() },
      ],
    },
  ],
}
