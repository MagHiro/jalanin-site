import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" DROP COLUMN "quick_donate_label";
  ALTER TABLE "pages_blocks_hero" DROP COLUMN "quick_donate_href";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero" ADD COLUMN "quick_donate_label" varchar DEFAULT 'Quick donate' NOT NULL;
   ALTER TABLE "pages_blocks_hero" ADD COLUMN "quick_donate_href" varchar DEFAULT '#page-end' NOT NULL;
   ALTER TABLE "pages_blocks_hero" ALTER COLUMN "quick_donate_href" DROP DEFAULT;`)
}
