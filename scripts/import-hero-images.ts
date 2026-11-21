import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', depth: 0, limit: 1, where: { slug: { equals: 'home' } } })
    const layout = home?.layout
    const hero = layout?.find((block) => block.blockType === 'hero')
    if (!home || !layout || !hero) throw new Error('The homepage needs a Hero block first.')
    if (hero.rotatingImages?.length) return

    const rotatingImages = []
    for (const name of ['hands-on-experience', 'network-session', 'professional-placement']) {
      const filename = `${name}.webp`
      const { docs: [existing] } = await payload.find({ collection: 'media', limit: 1, where: { filename: { equals: filename } } })
      const media = existing ?? await payload.create({ collection: 'media', data: { alt: name.replaceAll('-', ' ') }, filePath: `public/images/internship/${filename}` })
      rotatingImages.push({ image: media.id })
    }
    await payload.update({ collection: 'pages', id: home.id, data: {
      layout: layout.map((block) => block === hero ? { ...hero, rotatingImages } : block),
    } })
    console.log(`Linked ${rotatingImages.length} Media images to the homepage Hero.`)
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1 })
