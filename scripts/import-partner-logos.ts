import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../src/payload.config'

const logos = [
  ['BINUS University', 'binus-university.svg'],
  ['Ngee Ann Polytechnic', 'ngee-ann-polytechnic.png'],
  ['Startup Bandung', 'startup-bandung.png'],
  ['Ditsy', 'ditsy.png'],
  ['Jubelo', 'jubelo.png'],
]

async function main() {
  const payload = await getPayload({ config })
  try {
    const { docs: [home] } = await payload.find({ collection: 'pages', depth: 0, limit: 1, where: { slug: { equals: 'home' } } })
    const layout = home?.layout
    const index = layout?.findIndex((block) => block.blockType === 'hero') ?? -1
    if (!home || !layout || index < 0) throw new Error('The home page needs a Hero block first.')

    const partners = []
    for (const [name, source] of logos) {
      const filename = source.replace(/\.svg$/, '.png')
      const { docs: [existing] } = await payload.find({ collection: 'media', limit: 1, where: { filename: { equals: filename } } })
      const path = `public/images/partnership/${source}`
      const data = source.endsWith('.svg') ? await sharp(path, { density: 192 }).png().toBuffer() : undefined
      const media = existing ?? await payload.create({ collection: 'media', data: { alt: name }, ...(data ? {
        file: { data, name: filename, size: data.length, mimetype: 'image/png' },
      } : { filePath: path }) })
      partners.push({ name, logo: media.id })
    }
    await payload.update({ collection: 'pages', id: home.id, data: {
      layout: layout.map((block, i) => i === index && block.blockType === 'hero' ? { ...block, partners } : block),
    } })
    console.log(`Linked ${partners.length} Media logos to the homepage.`)
  } finally {
    await payload.destroy()
  }
}

void main().catch((error) => { console.error(error); process.exitCode = 1 })
