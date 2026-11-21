import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_feature_cards_cards" ADD COLUMN "icon_image_id" integer;
  ALTER TABLE "pages_blocks_feature_cards_cards" ADD CONSTRAINT "pages_blocks_feature_cards_cards_icon_image_id_media_id_fk" FOREIGN KEY ("icon_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_feature_cards_cards_icon_image_idx" ON "pages_blocks_feature_cards_cards" USING btree ("icon_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_feature_cards_cards" DROP CONSTRAINT "pages_blocks_feature_cards_cards_icon_image_id_media_id_fk";
  
  DROP INDEX "pages_blocks_feature_cards_cards_icon_image_idx";
  ALTER TABLE "pages_blocks_feature_cards_cards" DROP COLUMN "icon_image_id";`)
}
