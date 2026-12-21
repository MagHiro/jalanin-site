import { getPayload } from 'payload'
import { services, servicesHeading } from '../src/collections/home-services'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1 })
    const layout = home?.layout
    const feature = layout?.find((block) => block.blockType === 'featureCards')
    if (!home || !layout || !feature) throw new Error('No homepage Feature Cards block found.')
    await payload.update({ collection: 'pages', id: home.id, data: {
      layout: layout.map((block) => block === feature ? {
        ...feature, badge: 'Our Services', heading: servicesHeading,
        introLink: { label: 'Explore our services', href: '#services' },
        cards: services.map((service, index) => ({ ...service, link: index === 0
          ? { label: 'Explore internships', href: '/internship-programme' }
          : { label: `Enquire about ${service.title.toLowerCase()}`, href: '/contact-us#contact' } })),
      } : block),
    } })
    console.log(`Updated the homepage with ${services.length} services.`)
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1 })
