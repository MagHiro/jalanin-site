import type { Block } from 'payload'
import { linkFields } from './linkFields'

const heroImageDescription = 'Display aspect ratio: 1.96:1 (width to height). Use a wide image, such as 980 × 500 px; the image is cropped to fill the frame.'

export const Hero: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  fields: [
    { name: 'beforeImage', type: 'text', required: true, defaultValue: 'Hope' },
    { name: 'image', type: 'upload', relationTo: 'media', required: true, admin: { description: heroImageDescription } },
    {
      name: 'rotatingImages',
      type: 'array',
      maxRows: 3,
      admin: { description: 'Optional slides, displayed in order instead of the single image.' },
      fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true, admin: { description: heroImageDescription } }],
    },
    { name: 'afterImage', type: 'text', required: true, defaultValue: 'Rise' },
    { name: 'secondLine', type: 'text', required: true, defaultValue: 'is Support' },
    { name: 'donate', type: 'group', fields: linkFields('Donate') },
    { name: 'help', type: 'group', fields: linkFields('I need help') },
    {
      name: 'partners',
      type: 'array',
      maxRows: 5,
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'No fixed aspect ratio. Logos scale to fit without cropping.' } },
      ],
    },
  ],
}
