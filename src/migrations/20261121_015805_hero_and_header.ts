import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_headers_name" AS ENUM('site');
  CREATE TABLE "pages_blocks_hero_partners" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer
  );
  
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"before_image" varchar DEFAULT 'Hope' NOT NULL,
  	"image_id" integer NOT NULL,
  	"after_image" varchar DEFAULT 'Rise' NOT NULL,
  	"second_line" varchar DEFAULT 'is Support' NOT NULL,
  	"donate_label" varchar DEFAULT 'Donate' NOT NULL,
  	"donate_href" varchar NOT NULL,
  	"help_label" varchar DEFAULT 'I need help' NOT NULL,
  	"help_href" varchar NOT NULL,
  	"quick_donate_label" varchar DEFAULT 'Quick donate' NOT NULL,
  	"quick_donate_href" varchar NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "headers_navigation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "headers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" "enum_headers_name" DEFAULT 'site' NOT NULL,
  	"logo_id" integer NOT NULL,
  	"phone" varchar,
  	"donate_label" varchar DEFAULT 'Donate' NOT NULL,
  	"donate_href" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "headers_id" integer;
  ALTER TABLE "pages_blocks_hero_partners" ADD CONSTRAINT "pages_blocks_hero_partners_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_partners" ADD CONSTRAINT "pages_blocks_hero_partners_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "headers_navigation" ADD CONSTRAINT "headers_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."headers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "headers" ADD CONSTRAINT "headers_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_partners_order_idx" ON "pages_blocks_hero_partners" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_partners_parent_id_idx" ON "pages_blocks_hero_partners" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_partners_logo_idx" ON "pages_blocks_hero_partners" USING btree ("logo_id");
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_image_idx" ON "pages_blocks_hero" USING btree ("image_id");
  CREATE INDEX "headers_navigation_order_idx" ON "headers_navigation" USING btree ("_order");
  CREATE INDEX "headers_navigation_parent_id_idx" ON "headers_navigation" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "headers_name_idx" ON "headers" USING btree ("name");
  CREATE INDEX "headers_logo_idx" ON "headers" USING btree ("logo_id");
  CREATE INDEX "headers_updated_at_idx" ON "headers" USING btree ("updated_at");
  CREATE INDEX "headers_created_at_idx" ON "headers" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_headers_fk" FOREIGN KEY ("headers_id") REFERENCES "public"."headers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_headers_id_idx" ON "payload_locked_documents_rels" USING btree ("headers_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_hero_partners" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_hero" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "headers_navigation" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "headers" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_hero_partners" CASCADE;
  DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "headers_navigation" CASCADE;
  DROP TABLE "headers" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_headers_fk";
  
  DROP INDEX "payload_locked_documents_rels_headers_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "headers_id";
  DROP TYPE "public"."enum_headers_name";`)
}
