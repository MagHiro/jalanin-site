import { slugField, type BlocksField, type CollectionConfig } from 'payload'
import { Hero } from './Hero'
import { FeatureCards } from './FeatureCards'
import { GrowthStory } from './GrowthStory'

const layoutField: BlocksField = {
  name: 'layout',
  type: 'blocks',
  blocks: [
    Hero,
    FeatureCards,
    GrowthStory,
    {
      slug: 'formEmbed',
      interfaceName: 'FormEmbedBlock',
      labels: { singular: 'Form Embed', plural: 'Form Embeds' },
      fields: [
        { name: 'heading', type: 'text', required: true, defaultValue: 'Contact us' },
        { name: 'description', type: 'textarea' },
        { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
      ],
    },
    {
      slug: 'values',
      interfaceName: 'ValuesBlock',
      labels: { singular: 'Jalanin Values', plural: 'Jalanin Values' },
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'description', type: 'textarea', required: true },
        { name: 'items', type: 'array', required: true, minRows: 1, fields: [
          { name: 'title', type: 'text', required: true },
          { name: 'description', type: 'textarea', required: true },
          {
            name: 'image', type: 'upload', relationTo: 'media',
            admin: { description: 'Target aspect ratio: 16:10 (width to height). The image is cropped to fill the panel, which can be taller on desktop.' },
          },
        ] },
      ],
    },
    {
      slug: 'latestPosts',
      interfaceName: 'LatestPostsBlock',
      labels: { singular: 'Latest Posts', plural: 'Latest Posts' },
      fields: [{ name: 'heading', type: 'text', required: true, defaultValue: 'From the Journal' }],
    },
    {
      slug: 'richText',
      labels: { singular: 'Rich Text', plural: 'Rich Text Blocks' },
      fields: [{ name: 'content', type: 'richText', required: true }],
    },
    {
      slug: 'image',
      fields: [
        {
          name: 'image', type: 'upload', relationTo: 'media', required: true,
          admin: { description: 'No fixed aspect ratio. The image keeps its original proportions without cropping.' },
        },
        { name: 'caption', type: 'text' },
      ],
    },
  ],
}

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: { read: () => true },
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'parent', 'slug'] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Home',
          fields: [
            { name: 'title', type: 'text', required: true },
            {
              name: 'parent',
              label: 'Page Parent',
              type: 'relationship',
              relationTo: 'pages',
              filterOptions: ({ id }) => id ? { id: { not_equals: id } } : true,
            },
            slugField({
              overrides: (row) => ({
                ...row,
                admin: { ...row.admin, position: undefined },
                fields: row.fields.map((field) => field.type === 'text' ? {
                  ...field,
                  validate: (value: unknown) =>
                    (typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) &&
                      !['admin', 'api', 'posts'].includes(value)) || 'Enter a URL slug such as about-us (not admin, api, or posts).',
                } : field),
              }),
            }),
          ],
        },
        { label: 'Layout', fields: [layoutField] },
      ],
    },
  ],
}
