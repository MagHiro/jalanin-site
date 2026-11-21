import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "pages_blocks_rich_text" SET "_order" = "_order" + 1 WHERE "_path" = 'layout';
  UPDATE "pages_blocks_image" SET "_order" = "_order" + 1 WHERE "_path" = 'layout';

  INSERT INTO "pages_blocks_rich_text" ("_order", "_parent_id", "_path", "id", "content")
  SELECT 1, "id", 'layout', md5('legacy-page-' || "id"), jsonb_build_object('root',
    jsonb_build_object('type', 'root', 'version', 1, 'direction', null, 'format', '', 'indent', 0,
      'children', jsonb_build_array(jsonb_build_object('type', 'heading', 'tag', 'h1', 'version', 1,
        'direction', null, 'format', '', 'indent', 0, 'children', jsonb_build_array(
          jsonb_build_object('type', 'text', 'version', 1, 'text', "title", 'format', 0,
            'detail', 0, 'mode', 'normal', 'style', ''))))
      || COALESCE(NULLIF("content" #> '{root,children}', 'null'::jsonb), '[]'::jsonb)))
  FROM "pages";

  ALTER TABLE "pages" DROP COLUMN "title";
  ALTER TABLE "pages" DROP COLUMN "generate_slug";
  ALTER TABLE "pages" DROP COLUMN "content";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "pages" ADD COLUMN "title" varchar;
  UPDATE "pages" SET "title" = "slug";
  ALTER TABLE "pages" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "pages" ADD COLUMN "generate_slug" boolean DEFAULT true;
  ALTER TABLE "pages" ADD COLUMN "content" jsonb;`)
}
