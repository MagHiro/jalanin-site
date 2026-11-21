import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "form_submissions" ADD COLUMN "receipt_key" varchar;
  CREATE UNIQUE INDEX "form_submissions_receipt_key_idx" ON "form_submissions" USING btree ("receipt_key");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "form_submissions_receipt_key_idx";
  ALTER TABLE "form_submissions" DROP COLUMN "receipt_key";`)
}
