import { postgresAdapter } from '@payloadcms/db-postgres'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import path from 'node:path'
import sharp from 'sharp'
import { Categories } from './collections/Categories'
import { Header } from './globals/Header'
import { Footer } from './globals/Footer'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Posts } from './collections/Posts'
import { SmtpSettings } from './collections/SmtpSettings'
import { payloadSmtp } from './lib/email/payload-smtp'
import { notifyFormSubmission } from './lib/email/form-notification'
import { adminReset, resetSubject } from './lib/email/admin-reset'

const local = process.env.NODE_ENV === 'development'
const src = path.resolve('src')
const withSEO = seoPlugin({ collections: ['posts', 'pages'], uploadsCollection: 'media', tabbedUI: true })

export default buildConfig({
  admin: { user: 'users', importMap: { baseDir: src } },
  collections: [{ slug: 'users', auth: {
    cookies: { secure: !local, sameSite: 'Lax' },
    forgotPassword: {
      expiration: 3600000,
      generateEmailSubject: () => resetSubject,
      generateEmailHTML: (args) => adminReset(args?.token ?? '').html,
    },
    tokenExpiration: 3600,
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  }, fields: [] }, Posts, Categories, Pages, Media, SmtpSettings],
  email: payloadSmtp,
  upload: { limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true },
  globals: [Header, Footer],
  plugins: [
    withSEO,
    formBuilderPlugin({
      formOverrides: { access: { read: ({ req }) => Boolean(req.user) } },
      formSubmissionOverrides: {
        access: { create: () => false },
        hooks: { afterChange: [notifyFormSubmission] },
        fields: ({ defaultFields }) => [...defaultFields, {
          name: 'receiptKey', type: 'text', unique: true, hidden: true,
        }],
      },
    }),
  ],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? (local ? 'local-development-only' : ''),
  db: postgresAdapter({
    pool: {
      connectionTimeoutMillis: 5000,
      statement_timeout: 15000,
      idle_in_transaction_session_timeout: 30000,
      connectionString: process.env.DATABASE_URL ??
        (local ? 'postgres://payload:payload@127.0.0.1:5432/payload' : undefined),
    },
    migrationDir: path.join(src, 'migrations'),
  }),
  sharp,
})
