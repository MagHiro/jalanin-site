import type { Block } from 'payload'

export const GrowthStory: Block = {
  slug: 'growthStory',
  interfaceName: 'GrowthStoryBlock',
  labels: { singular: 'Growth Story', plural: 'Growth Stories' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'photos', type: 'array', required: true, minRows: 3, maxRows: 3, fields: [
      {
        name: 'image', type: 'upload', relationTo: 'media', required: true,
        admin: { description: 'No fixed aspect ratio. Photos scale to their column width and keep their original proportions.' },
      },
    ] },
  ],
}
