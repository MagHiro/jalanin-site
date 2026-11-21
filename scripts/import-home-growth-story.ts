import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const photos = [
  [3, 'Attendees seated in a large workshop room'],
  [2, 'A speaker presenting to a classroom audience'],
  [1, 'Participants posing together for a group photo'],
] as const

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, depth: 0, limit: 1 })
    const layout = home?.layout
    const after = layout?.findIndex((block) => block.blockType === 'featureCards') ?? -1
    if (!home || !layout || after < 0) throw new Error('No homepage Feature Cards block found.')
    const existingStory = layout.find((block) => block.blockType === 'growthStory')
    if (existingStory && !process.argv.includes('--refresh-photos')) return

    const images = await Promise.all(photos.map(async ([number, alt]) => {
      const filename = `jalanin-documentation-${number}-refined.webp`
      const { docs: [existing] } = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
      if (existing) return { image: existing.id }
      const response = await fetch(`https://jalanin.com/images/documentation/documentation-${number}.png`, { signal: AbortSignal.timeout(30000) })
      if (!response.ok) throw new Error(`Could not download photo ${number}: ${response.status}`)
      const data = await sharp(Buffer.from(await response.arrayBuffer())).resize({ width: 1600, withoutEnlargement: true }).sharpen({ sigma: 0.55 }).webp({ quality: 94 }).toBuffer()
      const media = await payload.create({ collection: 'media', data: { alt }, file: { name: filename, mimetype: 'image/webp', data, size: data.length } })
      return { image: media.id }
    }))

    await payload.update({ collection: 'pages', id: home.id, data: { layout: existingStory
      ? layout.map((block) => block === existingStory ? { ...existingStory, photos: images } : block)
      : [
      ...layout.slice(0, after + 1),
      {
        blockType: 'growthStory',
        heading: 'Your Gateway to Global Growth.',
        description: 'Jalanin delivers integrated consultancy, mentorship, and global networks to help businesses expand with confidence. We simplify complex international processes, making growth accessible and empowering our clients to thrive across borders and industries.',
        photos: images,
      },
      ...layout.slice(after + 1),
    ] } })
    console.log(existingStory ? 'Refreshed Growth Story photos.' : 'Added Growth Story after Feature Cards.')
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1 })
