import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const values = [
  ['Connectedness', 'Connect people and businesses with trusted networks and partners to unlock new opportunities.'],
  ['Evolution', 'Grow together by learning, adapting, and embracing change.'],
  ['Support', 'We walk with you, offering guidance and encouragement every step of the way.'],
  ['Empowerment', 'Simplify complex global processes, making them clear and accessible for everyone.'],
  ['Integrity', 'Act with transparency and long-term trust, because your future matters.'],
] as const

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1 })
    const layout = home?.layout
    const after = layout?.findIndex((block) => block.blockType === 'latestPosts') ?? -1
    if (!home || !layout || after < 0) throw new Error('No homepage Latest Posts block found.')
    if (layout.some((block) => block.blockType === 'values')) return

    const items = await Promise.all(values.map(async ([title, description]) => {
      const slug = title === 'Evolution' ? 'evolve' : title.toLowerCase()
      const filename = `jalanin-value-${slug}.webp`
      const { docs: [existing] } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
      if (existing) return { title, description, image: existing.id }
      const response = await fetch(`https://jalanin.com/images/strategy/${slug}.png`, { signal: AbortSignal.timeout(20000) })
      if (!response.ok) throw new Error(`Could not download ${slug}: ${response.status}`)
      const data = await sharp(Buffer.from(await response.arrayBuffer())).resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 90 }).toBuffer()
      const media = await payload.create({ collection: 'media', data: { alt: '' }, file: { name: filename, mimetype: 'image/webp', data, size: data.length } })
      return { title, description, image: media.id }
    }))

    await payload.update({ collection: 'pages', id: home.id, data: { layout: [
      ...layout.slice(0, after + 1),
      { blockType: 'values', heading: 'What Sets Jalanin Apart', description: 'We combine trusted networks, strategic guidance, and hands-on mentorship to help you connect, adapt, and grow with confidence across borders.', items },
      ...layout.slice(after + 1),
    ] } })
    console.log('Added Jalanin Values after Latest Posts.')
  } finally {
    await payload.destroy()
  }
}

void main().then(() => process.exit(0), (error) => { console.error(error); process.exit(1) })
