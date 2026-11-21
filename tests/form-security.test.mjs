import assert from 'node:assert/strict'
import { test } from 'node:test'
import { digest, formOrigin, uniqueText, verifyTurnstile } from '../src/app/(site)/form-security.ts'
import { safeLink } from '../src/app/(site)/safe-link.ts'

test('CMS links allow approved protocols and local links only', () => {
  for (const valid of ['/posts', '#page-end', 'https://jalanin.com/path', 'mailto:team@jalanin.com', 'tel:+621234567']) {
    assert.equal(safeLink(valid), valid)
  }
  for (const invalid of ['//example.com', '/\\example.com', 'data:text/plain,example', 'ftp://example.com', 'https://name@example.com', '/bad\npath']) {
    assert.equal(safeLink(invalid), undefined)
  }
})

test('production requires an exact configured HTTPS origin', () => {
  assert.equal(formOrigin(undefined, false, 'example.com'), null)
  for (const invalid of ['https://example.com/', 'https://example.com/path', 'http://example.com', 'https://user@example.com']) {
    assert.equal(formOrigin(invalid, false, null), null)
  }
  assert.equal(formOrigin('https://example.com', false, 'ignored.example').hostname, 'example.com')
  assert.equal(formOrigin(undefined, true, 'localhost:3000').origin, 'http://localhost:3000')
})

test('form inputs must be single, bounded text values without null bytes', () => {
  const data = new FormData()
  assert.equal(uniqueText(data, 'a', 10), null)
  data.set('a', '')
  assert.equal(uniqueText(data, 'a', 0), '')
  data.append('a', 'duplicate')
  assert.equal(uniqueText(data, 'a', 10), null)
  for (const invalid of ['over limit', '\0', new Blob(['file'])]) {
    data.set('a', invalid)
    assert.equal(uniqueText(data, 'a', 2), null)
  }
})

test('verification requires the expected action and hostname and fails closed', async (t) => {
  const good = { success: true, action: 'form_submit', hostname: 'example.com' }
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(good))
  const verify = () => verifyTurnstile('test-secret', 'test-token', 'example.com')
  assert.equal(await verify(), 'verified')
  assert.equal(fetch.mock.calls[0].arguments[1].redirect, 'error')
  for (const invalid of [null, { ...good, success: false }, { ...good, action: 'other' }, { ...good, hostname: 'other.example' }]) {
    fetch.mock.mockImplementation(async () => Response.json(invalid))
    assert.equal(await verify(), 'rejected')
  }
  fetch.mock.mockImplementation(async () => new Response('invalid JSON'))
  assert.equal(await verify(), 'unavailable')
  fetch.mock.mockImplementation(async () => { throw new Error('network unavailable') })
  assert.equal(await verify(), 'unavailable')
})

test('receipt key is deterministic and does not store the raw token', () => {
  assert.match(digest('token'), /^[0-9a-f]{64}$/)
  assert.equal(digest('token'), digest('token'))
  assert.notEqual(digest('token'), digest('another token'))
})
