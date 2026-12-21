import { type MigrateUpArgs, sql } from '@payloadcms/db-postgres'
import { services, servicesHeading } from '../collections/home-services'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  const homeServices = sql`SELECT block.id FROM pages_blocks_feature_cards block
    JOIN pages ON pages.id = block._parent_id WHERE pages.slug = 'home' AND block.heading = 'All You Need to Run Your Businesses Effectively'`

  await db.execute(sql`DELETE FROM pages_blocks_feature_cards_cards WHERE _parent_id IN (${homeServices})`)
  for (const [index, service] of services.entries()) {
    const href = index === 0 ? '/internship-programme' : '/contact-us#contact'
    const label = index === 0 ? 'Explore internships' : 'Enquire about ' + service.title.toLowerCase()
    await db.execute(sql`
      INSERT INTO pages_blocks_feature_cards_cards (_order, _parent_id, id, icon, title, description, link_label, link_href)
      SELECT ${index + 1}, id, md5(id || ${service.icon}), CAST(${service.icon} AS enum_pages_blocks_feature_cards_cards_icon),
        ${service.title}, ${service.description}, ${label}, ${href} FROM (${homeServices}) AS blocks`)
  }
  await db.execute(sql`UPDATE pages_blocks_feature_cards SET heading = ${servicesHeading}, intro_link_href = '#services'
    WHERE id IN (${homeServices})`)
  await db.execute(sql`
    UPDATE pages_blocks_latest_posts SET heading = 'From the Journal' WHERE heading = 'Latest posts'
      AND _parent_id IN (SELECT id FROM pages WHERE slug = 'home');
    UPDATE pages_blocks_values_items SET title = 'Evolution' WHERE title = 'Evolve'
      AND _parent_id IN (SELECT block.id FROM pages_blocks_values block JOIN pages ON pages.id = block._parent_id WHERE pages.slug = 'home');
    UPDATE header_navigation SET label = 'Journal', href = '/posts' WHERE href IN ('/post', '/posts') AND lower(label) = 'blogs';
    UPDATE header_navigation SET label = 'Internship Programme', href = '/internship-programme' WHERE lower(trim(label)) IN ('internship program', 'internship programme');
    UPDATE posts SET title = replace(title, 'memorizing', 'memorising'), meta_title = replace(meta_title, 'memorizing', 'memorising')
      WHERE slug = 'internship-interview';
    UPDATE posts SET content = jsonb_set(content, '{root,children}', coalesce((
      SELECT jsonb_agg(node ORDER BY position)
      FROM jsonb_array_elements(content #> '{root,children}') WITH ORDINALITY AS nodes(node, position)
      WHERE (node->>'type' = 'paragraph' AND CASE WHEN jsonb_typeof(node->'children') = 'array'
        THEN jsonb_array_length(node->'children') = 1 AND node #>> '{children,0,text}' = 'Sample editorial content.'
        ELSE false END) IS NOT TRUE
    ), '[]'::jsonb))
      WHERE slug IN ('cross-border-pilot', 'internship-portfolio', 'partner-conversations', 'internship-interview', 'first-week-internship')
        AND jsonb_typeof(content #> '{root,children}') = 'array';
    UPDATE posts SET content = replace(content::text, 'anonymized examples', 'anonymised examples')::jsonb
      WHERE slug = 'internship-portfolio';
    UPDATE forms_blocks_country SET label = 'Country', required = false WHERE _parent_id IN (
      SELECT block.form_id FROM pages_blocks_form_embed block JOIN pages ON pages.id = block._parent_id WHERE pages.slug = 'contact-us'
    );`)

  // Use other existing CMS images only for the covers still using the duplicated originals.
  const replacements = [
    ['first-week-internship', 'hands-on-experience.webp', 'jalanin-value-support.webp'],
    ['internship-interview', 'professional-placement.webp', 'jalanin-value-integrity.webp'],
    ['partner-conversations', 'network-session.webp', 'jalanin-value-connectedness.webp'],
  ] as const
  for (const [slug, previous, replacement] of replacements) {
    await db.execute(sql`UPDATE posts SET meta_image_id = new_image.id FROM media old_image, media new_image
      WHERE posts.slug = ${slug} AND posts.meta_image_id = old_image.id AND old_image.filename = ${previous}
        AND new_image.filename = ${replacement}`)
  }
}

// Editorial changes are retained if application code is rolled back.
export async function down(): Promise<void> {}
