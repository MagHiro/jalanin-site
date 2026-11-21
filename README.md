# Payload CMS

## Local development

With Node.js 24, pnpm, and Docker Compose installed:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` starts PostgreSQL in Docker and runs Next.js on your machine. Open <http://localhost:3000/admin> to create the first admin account. Run `pnpm db:down` to stop PostgreSQL without deleting its data.

Upload images in the Media collection. Posts and Pages can use them in rich text and as social images in the SEO tab. Uploads are stored in `media/` locally and in a dedicated Docker volume in production.

## Homepage design

1. Upload the Jalanin logo, hero photograph, and partner logos to **Media**.
2. Open **Globals → Header**. Set the navigation links in order, select the Jalanin logo, and enter the phone number and Donate URL. This header appears on all public pages.
3. Edit the page with slug `home`. Add a **Hero** as its first **Layout** block, select the photograph, and set the Donate and I Need Help links. Add the partner logos in display order.

The homepage is served at `/`. Existing pages are not automatically updated with the new block.

## Production

Copy `.env.example` to `.env` and set `PAYLOAD_SECRET` and `POSTGRES_PASSWORD` using separate outputs from `openssl rand -hex 32`. Use a hex password so it can be embedded in the PostgreSQL URL as-is.

```sh
docker compose up -d --build
```

The app applies committed migrations on startup. PostgreSQL uses a separate production volume and is not exposed on the host. The app listens on host loopback port 3000; use an HTTPS reverse proxy for public access. On a fresh database, temporarily set `ALLOW_ADMIN_BOOTSTRAP=true` in Compose and create the first admin through a private HTTPS endpoint. Remove the setting and recreate the app container before making the site public. Existing installations do not need this setting. Production admin cookies require HTTPS.

The application limits individual uploads to 10 MiB. Also enforce total request size, connection timeouts, and rate limits at the public proxy; allow enough multipart overhead for legitimate uploads. Run `pnpm test:security` and `pnpm audit --prod` when updating dependencies.

After changing the schema, run `NODE_ENV=development pnpm payload migrate:create <name>` and commit the generated files in `src/migrations` before deploying.
# Contact form spam protection

The public Form Embed requires Cloudflare Turnstile. Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in `.env.local` for `pnpm dev` or in the production Compose environment. Rotate any secret shared outside your secret store. In production, also set `PUBLIC_SITE_ORIGIN` to the exact canonical HTTPS origin (for example, `https://www.example.com`, without a trailing slash), and authorize that hostname in Cloudflare. Use a separate widget for local browser testing; Cloudflare's generic test responses may not match the strict hostname and action checks. Without the required configuration, the form displays its email fallback.

Apply the submission receipt migration before serving the new code. The database enforces one stored submission per Turnstile token, including across app processes; it does not deduplicate separate submissions made with fresh challenges.

At the public proxy, redirect alternate hosts to the canonical origin, overwrite forwarded host/protocol and client-address headers, enable HSTS after verifying HTTPS, and rate-limit public POSTs and admin authentication using the trusted client address. Apply POST limits to all pages that can embed forms, not just `/contact-us`. Do not expose the app port directly, and protect admin access behind an identity-aware proxy where possible. Keep production migrations single-run if you add app replicas, and review submission retention and database backup access because messages contain personal data.
