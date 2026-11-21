import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "pages_blocks_growth_story_photos" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_blocks_growth_story" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"heading" varchar NOT NULL,
  	"description" varchar NOT NULL,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_growth_story_photos" ADD CONSTRAINT "pages_blocks_growth_story_photos_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_growth_story_photos" ADD CONSTRAINT "pages_blocks_growth_story_photos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_growth_story"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_growth_story" ADD CONSTRAINT "pages_blocks_growth_story_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_growth_story_photos_order_idx" ON "pages_blocks_growth_story_photos" USING btree ("_order");
  CREATE INDEX "pages_blocks_growth_story_photos_parent_id_idx" ON "pages_blocks_growth_story_photos" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_growth_story_photos_image_idx" ON "pages_blocks_growth_story_photos" USING btree ("image_id");
  CREATE INDEX "pages_blocks_growth_story_order_idx" ON "pages_blocks_growth_story" USING btree ("_order");
  CREATE INDEX "pages_blocks_growth_story_parent_id_idx" ON "pages_blocks_growth_story" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_growth_story_path_idx" ON "pages_blocks_growth_story" USING btree ("_path");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_growth_story_photos" CASCADE;
  DROP TABLE "pages_blocks_growth_story" CASCADE;`)
}
