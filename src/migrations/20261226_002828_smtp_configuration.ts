import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TABLE "smtp_settings" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar NOT NULL,
    "encrypted_settings" varchar NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "smtp_settings_id" integer;
  ALTER TABLE "footer" ADD COLUMN "kicker" varchar DEFAULT 'Your next chapter';
  CREATE UNIQUE INDEX "smtp_settings_key_idx" ON "smtp_settings" USING btree ("key");
  CREATE INDEX "smtp_settings_updated_at_idx" ON "smtp_settings" USING btree ("updated_at");
  CREATE INDEX "smtp_settings_created_at_idx" ON "smtp_settings" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_smtp_settings_fk" FOREIGN KEY ("smtp_settings_id") REFERENCES "public"."smtp_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_smtp_settings_id_idx" ON "payload_locked_documents_rels" USING btree ("smtp_settings_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_smtp_settings_fk";
  DROP INDEX "payload_locked_documents_rels_smtp_settings_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "smtp_settings_id";
  ALTER TABLE "footer" DROP COLUMN "kicker";
  DROP TABLE "smtp_settings";`)
}
