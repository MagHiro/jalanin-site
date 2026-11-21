import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Form } from '../payload-types'

const contactFields: NonNullable<Form['fields']> = [
  { blockType: 'text', name: 'phone', label: 'Phone number', width: 50 },
  { blockType: 'country', name: 'country', label: 'Country', width: 50 },
]

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [page] } = await payload.find({ collection: 'pages', where: { slug: { equals: 'contact-us' } }, limit: 1 })
    if (page) {
      const embed = page.layout?.find((block) => block.blockType === 'formEmbed')
      const id = typeof embed?.form === 'object' ? embed.form.id : embed?.form
      if (!id) return
      const form = await payload.findByID({ collection: 'forms', id })
      const fields = form.fields ?? []
      const missing = contactFields.filter((candidate) => 'name' in candidate && !fields.some((field) => 'name' in field && field.name === candidate.name))
      if (!missing.length) return
      const message = fields.findIndex((field) => field.blockType === 'textarea')
      const index = message < 0 ? fields.length : message
      await payload.update({ collection: 'forms', id, data: { fields: [...fields.slice(0, index), ...missing, ...fields.slice(index)] } })
      console.log('Updated the existing contact form.')
      return
    }
    const { docs: [existing] } = await payload.find({ collection: 'forms', where: { title: { equals: 'Contact us' } }, limit: 1 })
    const form = existing ?? await payload.create({ collection: 'forms', data: {
      title: 'Contact us', submitButtonLabel: 'Send message', confirmationType: 'message',
      confirmationMessage: { root: { type: 'root', format: '', indent: 0, direction: null, version: 1, children: [
        { type: 'paragraph', version: 1, format: '', indent: 0, direction: null, children: [
          { type: 'text', version: 1, text: 'Thanks for reaching out to Jalanin.', format: 0, detail: 0, mode: 'normal', style: '' },
        ] },
      ] } },
      fields: [
        { blockType: 'text', name: 'name', label: 'Name', required: true, width: 50 },
        { blockType: 'email', name: 'email', label: 'Email', required: true, width: 50 },
        ...contactFields,
        { blockType: 'textarea', name: 'message', label: 'How can we help?', required: true, width: 100 },
      ],
    } })
    await payload.create({ collection: 'pages', data: {
      title: 'Contact us', slug: 'contact-us', meta: { title: 'Contact us | Jalanin', description: 'Send a message to the Jalanin team.' },
      layout: [{ blockType: 'formEmbed', heading: 'Contact us', description: 'Tell us what you’re working on and how we can help.', form: form.id }],
    } })
    console.log('Created /contact-us and linked its Payload form.')
  } finally {
    await payload.destroy()
  }
}

void main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1) })
