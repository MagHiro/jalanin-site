import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const services = [
  ['it-consultancy', 'IT Consultancy', 'Provides expert tech consultancy to help you build and scale with confidence.'],
  ['education-programs', 'Education Programs', 'Supports educational growth through incubation programs, collaborates with government bodies for impactful partnerships, and organizes campus visits to promote learning and engagement.'],
  ['business-consultancy', 'Business Consultancy', 'Offers robust visa support tailored to both corporate and academic needs, streamlining the paperwork and guidance required for professionals and students.'],
  ['connection-and-networking', 'Connection & Networking', "Access Jalanin's extensive Investors Network, connecting you with potential investors who are interested in supporting your growth."],
  ['ventures', 'Ventures', 'Provide guidance on strategies for expanding into new markets, helping you identify opportunities & overcome challenges.'],
  ['guest-support', 'Guest Support Services', 'Expertly manages event planning and execution, with dedicated support for logistics and accommodation to ensure every participant enjoys a seamless, comfortable experience.'],
]

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1 })
    const layout = home?.layout
    const feature = layout?.find((block) => block.blockType === 'featureCards')
    if (!home || !layout || !feature) throw new Error('No homepage Feature Cards block found.')
    const cards = await Promise.all(services.map(async ([slug, title, description]) => {
      const filename = `${slug}.png`
      const { docs: [existing] } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
      let iconImage = existing?.id
      if (!iconImage) {
        const response = await fetch(`https://jalanin.com/images/services/${filename}`, { signal: AbortSignal.timeout(15000) })
        if (!response.ok) throw new Error(`Unable to download ${filename}: ${response.status}`)
        const data = await sharp(Buffer.from(await response.arrayBuffer())).png().toBuffer()
        iconImage = (await payload.create({ collection: 'media', data: { alt: title }, file: { name: filename, data, size: data.length, mimetype: 'image/png' } })).id
      }
      return { title, description, icon: 'support' as const, iconImage, link: { label: `Explore ${title}`, href: 'https://jalanin.com/#services' } }
    }))
    await payload.update({ collection: 'pages', id: home.id, data: {
      layout: layout.map((block) => block === feature ? {
        ...feature, badge: 'Our Services', heading: 'All You Need to Run Your Businesses Effectively', cards,
      } : block),
    } })
    console.log(`Updated the homepage with ${cards.length} services.`)
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1 })
