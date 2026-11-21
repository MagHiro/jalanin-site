import type { Field } from 'payload'

export const linkFields = (label?: string): Field[] => [
  { name: 'label', type: 'text', required: true, defaultValue: label },
  {
    name: 'href',
    label: 'URL',
    type: 'text',
    required: true,
    validate: (value: unknown) =>
      (typeof value === 'string' && /^(?:\/(?![/\\])|#|https?:\/\/)[^\s\\]*$/i.test(value)) ||
      'Enter a site path, anchor, or HTTP(S) URL.',
  },
]
