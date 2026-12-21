import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  ALTER TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" ADD VALUE 'briefcase';
  ALTER TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" ADD VALUE 'calendar';
  ALTER TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" ADD VALUE 'graduation';
  ALTER TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" ADD VALUE 'passport';
  CREATE TABLE "_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_generate_slug" boolean DEFAULT true,
  	"version_slug" varchar,
  	"version_published_at" timestamp(3) with time zone,
  	"version_content" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_posts_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categories_id" integer
  );
  
  ALTER TABLE "posts" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "content" DROP NOT NULL;
  ALTER TABLE "pages_blocks_latest_posts" ALTER COLUMN "heading" SET DEFAULT 'From the Journal';
  ALTER TABLE "posts" ADD COLUMN "published_at" timestamp(3) with time zone;
  ALTER TABLE "posts" ADD COLUMN "_status" "enum_posts_status" DEFAULT 'draft';
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_rels" ADD CONSTRAINT "_posts_v_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_meta_version_meta_image_idx" ON "_posts_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_rels_order_idx" ON "_posts_v_rels" USING btree ("order");
  CREATE INDEX "_posts_v_rels_parent_idx" ON "_posts_v_rels" USING btree ("parent_id");
  CREATE INDEX "_posts_v_rels_path_idx" ON "_posts_v_rels" USING btree ("path");
  CREATE INDEX "_posts_v_rels_categories_id_idx" ON "_posts_v_rels" USING btree ("categories_id");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");`)
  await db.execute(sql`UPDATE posts SET _status = 'published', published_at = created_at`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // The old schema cannot represent drafts. Require them to be resolved before rolling back.
  await db.execute(sql`DO $$ BEGIN
    IF EXISTS (SELECT 1 FROM posts WHERE _status IS DISTINCT FROM 'published') THEN
      RAISE EXCEPTION 'Resolve unpublished posts before reverting the Journal schema';
    END IF;
  END $$;`)
  await db.execute(sql`
   ALTER TABLE "_posts_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_rels" CASCADE;
  ALTER TABLE "pages_blocks_feature_cards_cards" ALTER COLUMN "icon" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_feature_cards_cards" ALTER COLUMN "icon" SET DEFAULT 'support'::text;
  UPDATE "pages_blocks_feature_cards_cards" SET "icon" = 'support' WHERE "icon" IN ('briefcase', 'calendar', 'graduation', 'passport');
  DROP TYPE "public"."enum_pages_blocks_feature_cards_cards_icon";
  CREATE TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" AS ENUM('donation', 'support', 'volunteer');
  ALTER TABLE "pages_blocks_feature_cards_cards" ALTER COLUMN "icon" SET DEFAULT 'support'::"public"."enum_pages_blocks_feature_cards_cards_icon";
  ALTER TABLE "pages_blocks_feature_cards_cards" ALTER COLUMN "icon" SET DATA TYPE "public"."enum_pages_blocks_feature_cards_cards_icon" USING "icon"::"public"."enum_pages_blocks_feature_cards_cards_icon";
  DROP INDEX "posts__status_idx";
  ALTER TABLE "posts" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "content" SET NOT NULL;
  ALTER TABLE "pages_blocks_latest_posts" ALTER COLUMN "heading" SET DEFAULT 'Latest posts';
  ALTER TABLE "posts" DROP COLUMN "published_at";
  ALTER TABLE "posts" DROP COLUMN "_status";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_version_status";`)
}
