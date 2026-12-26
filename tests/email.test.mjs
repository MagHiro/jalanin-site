import assert from 'node:assert/strict'
import { test } from 'node:test'
import { convert } from 'html-to-text'
import nodemailer from 'nodemailer'
import { button, details, layout, logo } from '../src/lib/email/layout.ts'

test('embedded logo, safe form values and a readable plain-text alternative', async () => {
  const url = `https://jalanin.com/admin/reset/${'a'.repeat(100)}`
  const html = layout('Reset', details([['Name', '<img src=x>']]) + button('Reset', url), '', 'Admin').html
  assert.ok(html.includes('&lt;img src=x&gt;'))
  assert.ok(html.includes(`cid:${logo.cid}`))
  const text = convert(html, { wordwrap: false, selectors: [{ selector: 'img', format: 'skip' }] })
  assert.ok(text.includes(url))
  assert.ok(text.includes('https://jalanin.com/privacy'))
  const transport = nodemailer.createTransport({ streamTransport: true, buffer: true })
  const { message } = await transport.sendMail({ html, text, attachments: [logo] })
  for (const part of ['multipart/alternative', 'text/plain', 'text/html', 'multipart/related', 'image/png', `Content-ID: <${logo.cid}>`]) {
    assert.ok(message.toString().includes(part))
  }
})
