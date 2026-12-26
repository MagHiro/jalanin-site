import type { GlobalConfig } from 'payload'
import { linkFields } from '../collections/linkFields'

export const footerDefaults = {
  kicker: 'Your next chapter',
  heading: "Let's get started on something great",
  tagline: 'Menjadi Bagian Dari Dunia',
  contactLabel: 'Connect with us',
  contactEmail: 'business@jalanin.com',
  navigation: [{ label: 'Home', href: '/' }, { label: 'Journal', href: '/posts' }],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  access: { read: () => true },
  fields: [
    { name: 'kicker', type: 'text', label: 'Text above the heading', defaultValue: footerDefaults.kicker },
    { name: 'heading', type: 'text', required: true, defaultValue: footerDefaults.heading },
    { name: 'tagline', type: 'text', required: true, defaultValue: footerDefaults.tagline },
    { name: 'logo', type: 'upload', relationTo: 'media', admin: { description: 'Uses the Header logo when left blank.' } },
    { name: 'contactLabel', type: 'text', required: true, defaultValue: footerDefaults.contactLabel },
    { name: 'contactEmail', type: 'email', required: true, defaultValue: footerDefaults.contactEmail },
    { name: 'navigation', type: 'array', fields: linkFields(), defaultValue: footerDefaults.navigation },
  ],
}
