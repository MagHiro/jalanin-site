import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "header_navigation" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"logo_id" integer NOT NULL,
  	"phone" varchar,
  	"donate_label" varchar DEFAULT 'Donate' NOT NULL,
  	"donate_href" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  INSERT INTO "header" ("logo_id", "phone", "donate_label", "donate_href", "updated_at", "created_at")
  SELECT "logo_id", "phone", "donate_label", "donate_href", "updated_at", "created_at" FROM "headers" WHERE "name" = 'site';
  INSERT INTO "header_navigation" ("_order", "_parent_id", "id", "label", "href")
  SELECT n."_order", g."id", n."id", n."label", n."href"
  FROM "headers_navigation" n JOIN "headers" h ON h."id" = n."_parent_id" CROSS JOIN "header" g WHERE h."name" = 'site';
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "headers_id";
  DROP TABLE "headers_navigation" CASCADE;
  DROP TABLE "headers" CASCADE;
  ALTER TABLE "header_navigation" ADD CONSTRAINT "header_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header" ADD CONSTRAINT "header_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "header_navigation_order_idx" ON "header_navigation" USING btree ("_order");
  CREATE INDEX "header_navigation_parent_id_idx" ON "header_navigation" USING btree ("_parent_id");
  CREATE INDEX "header_logo_idx" ON "header" USING btree ("logo_id");
  DROP TYPE "public"."enum_headers_name";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_headers_name" AS ENUM('site');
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
  
  INSERT INTO "headers" ("logo_id", "phone", "donate_label", "donate_href", "updated_at", "created_at")
  SELECT "logo_id", "phone", "donate_label", "donate_href", COALESCE("updated_at", now()), COALESCE("created_at", now()) FROM "header" ORDER BY "id" LIMIT 1;
  INSERT INTO "headers_navigation" ("_order", "_parent_id", "id", "label", "href")
  SELECT n."_order", h."id", n."id", n."label", n."href"
  FROM "header_navigation" n CROSS JOIN "headers" h WHERE n."_parent_id" = (SELECT min("id") FROM "header");
  DROP TABLE "header_navigation" CASCADE;
  DROP TABLE "header" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "headers_id" integer;
  ALTER TABLE "headers_navigation" ADD CONSTRAINT "headers_navigation_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."headers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "headers" ADD CONSTRAINT "headers_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "headers_navigation_order_idx" ON "headers_navigation" USING btree ("_order");
  CREATE INDEX "headers_navigation_parent_id_idx" ON "headers_navigation" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "headers_name_idx" ON "headers" USING btree ("name");
  CREATE INDEX "headers_logo_idx" ON "headers" USING btree ("logo_id");
  CREATE INDEX "headers_updated_at_idx" ON "headers" USING btree ("updated_at");
  CREATE INDEX "headers_created_at_idx" ON "headers" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_headers_fk" FOREIGN KEY ("headers_id") REFERENCES "public"."headers"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_headers_id_idx" ON "payload_locked_documents_rels" USING btree ("headers_id");`)
}
