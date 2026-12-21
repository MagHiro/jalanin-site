import { slugField, type CollectionConfig } from 'payload'

export const Posts: CollectionConfig = {
  slug: 'posts',
  access: { read: ({ req }) => req.user ? true : { _status: { equals: 'published' } } },
  admin: { useAsTitle: 'title' },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    slugField(),
    { name: 'publishedAt', type: 'date', label: 'Publication date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'content', type: 'richText', required: true },
    { name: 'categories', type: 'relationship', relationTo: 'categories', hasMany: true },
  ],
  hooks: { beforeChange: [({ data, originalDoc }) => {
    if (data._status === 'published' && !data.publishedAt) {
      data.publishedAt = originalDoc?.publishedAt ?? new Date().toISOString()
    }
    return data
  }] },
}
