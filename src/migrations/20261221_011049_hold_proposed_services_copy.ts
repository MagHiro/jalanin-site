import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'
import { services, servicesHeading } from '../collections/home-services'

const previousHeading = 'All You Need to Run Your Businesses Effectively'
const descriptions = [
  'Explore internship opportunities.',
  'Enquire about immersion programmes and study tours.',
  'Enquire about study options.',
  'Get in touch about moving abroad.',
]

async function updateCopy(db: MigrateUpArgs['db'], from: string, to: string, restore: boolean) {
  const blocks = sql`SELECT block.id FROM pages_blocks_feature_cards block
    JOIN pages ON pages.id = block._parent_id WHERE pages.slug = 'home' AND block.heading = ${from}`

  for (const [index, service] of services.entries()) {
    const oldDescription = restore ? descriptions[index] : service.description
    const newDescription = restore ? service.description : descriptions[index]
    await db.execute(sql`UPDATE pages_blocks_feature_cards_cards SET description = ${newDescription}
      WHERE _parent_id IN (${blocks}) AND title = ${service.title} AND description = ${oldDescription}`)
  }

  await db.execute(sql`UPDATE pages_blocks_feature_cards SET heading = ${to} WHERE id IN (${blocks})`)
}

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await updateCopy(db, servicesHeading, previousHeading, false)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await updateCopy(db, previousHeading, servicesHeading, true)
}
