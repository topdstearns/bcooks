// Local contract tests. All secrets are temporary. The fetch stub only touches an
// in-memory database. No network access or Neon credentials are used.
import test, { after, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { registerHooks } from 'node:module'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = join(import.meta.dirname, '..')
const fileUrl = (name) => pathToFileURL(join(root, name)).href
// Follow the TypeScript alias used by Next, and give Node the same JSON imports.
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name.startsWith('@/lib/')) return { url: fileUrl(name.slice(2) + '.ts'), shortCircuit: true }
    if (context.parentURL?.startsWith(fileUrl('lib/')) && ['./model', './store'].includes(name))
      return { url: fileUrl('lib/' + name.slice(2) + '.ts'), shortCircuit: true }
    return next(name, context)
  },
  load(url, context, next) {
    if (url.startsWith(fileUrl('lib/content/')) && url.endsWith('.json'))
      return {
        format: 'module',
        source: 'export default ' + readFileSync(new URL(url), 'utf8'),
        shortCircuit: true,
      }
    return next(url, context)
  },
})
const api = await import('../app/api/[...rest]/route.ts')
const store = await import('../lib/store.ts')
const { initial, topics } = await import('../lib/model.ts')
const { loadPublicEdition } = await import('../lib/data.ts')
hooks.deregister()

const base = 'https://www.bcooks.com'
const client = '192.0.2.1'
const realFetch = globalThis.fetch
let sql, password, calls
beforeEach(() => {
  password = randomBytes(32).toString('base64url')
  process.env.BCOOKS_STUDIO_PASSWORD = password
  process.env.BCOOKS_SESSION_SECRET = randomBytes(32).toString('hex')
  process.env.DATABASE_URL =
    'postgresql://fixture:' +
    randomBytes(28).toString('hex') +
    '@ep-demo.us-east-2.aws.neon.tech/fixture?sslmode=require'
  sql?.close()
  sql = new DatabaseSync(':memory:')
  sql.function('octet_length', (v) => v.byteLength)
  sql.function('decode', (v, codec) => Buffer.from(v, codec))
  sql.function('encode', (v, codec) => Buffer.from(v).toString(codec))
  // The only SQLite differences are byte conversion, JSON casts, idempotent
  // ALTER and write CTEs. Exercise actual statements, parameters and constraints.
  sql.exec(
    readFileSync(join(root, 'db/schema.sql'), 'utf8').replace(
      /ALTER TABLE totals ADD COLUMN IF NOT EXISTS.*?;/,
      '',
    ),
  )
  calls = 0
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.us-east-2.aws.neon.tech/sql')
    assert.equal(options.method, 'POST')
    assert.equal(options.redirect, 'error')
    assert.equal(options.cache, 'no-store')
    assert.equal(options.headers['Neon-Connection-String'], process.env.DATABASE_URL)
    assert.equal(options.headers['Neon-Array-Mode'], 'true')
    assert.equal(options.headers['Neon-Raw-Text-Output'], 'true')
    calls++
    const { query, params } = JSON.parse(options.body)
    assert.ok(!query.includes(password))
    assert.ok(!options.body.includes(password))
    function execute(statement) {
      const args = []
      const text = statement.replace('value::jsonb', 'value').replace(/\$(\d+)/g, (_, n) => {
        args.push(params[Number(n) - 1])
        return '?'
      })
      const result = sql.prepare(text).all(...args)
      return result.map((row) => Object.values(row).map(String))
    }
    const statement = query.replace(/^WITH expired AS \((DELETE FROM [^)]+)\)\s*/, (_, cleanup) => {
      execute(cleanup)
      return ''
    })
    return Response.json({ rows: execute(statement) })
  }
})
after(() => {
  sql.close()
  globalThis.fetch = realFetch
})

function request(path, method = 'GET', data, cookie = '', origin = base, ip = client) {
  const photo = data instanceof Uint8Array
  return new Request(base + '/api/' + path, {
    method,
    headers: {
      host: 'www.bcooks.com',
      origin,
      cookie,
      'x-vercel-forwarded-for': ip,
      'content-type': photo ? 'image/jpeg' : 'application/json',
    },
    body: photo ? data : JSON.stringify(data),
  })
}
function send(path, method = 'GET', ...rest) {
  return api[method](request(path, method, ...rest))
}
async function signIn() {
  const r = await send('login', 'POST', { password })
  assert.equal(r.status, 200)
  const value = r.headers.get('set-cookie')
  assert.match(value, /^__Host-bcooks-studio=.+; Path=\/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800$/)
  assert.equal(r.headers.get('cache-control'), 'private, no-store')
  assert.ok(!value.includes(password))
  return value.split(';')[0]
}

test('no preview bypass, no remote request for invalid settings', async () => {
  assert.equal(store.preview, false)
  assert.equal(store.ready(), true)
  const old = process.env.DATABASE_URL
  process.env.DATABASE_URL = old.replace('neon.tech', 'example.invalid')
  assert.equal(store.ready(), false)
  process.env.DATABASE_URL = old
  process.env.BCOOKS_STUDIO_PASSWORD = 'short'
  assert.equal(store.ready(), false)
  process.env.BCOOKS_STUDIO_PASSWORD = password
  delete process.env.BCOOKS_SESSION_SECRET
  assert.equal((await send('desk')).status, 503)
  assert.equal((await send('login', 'POST', { password })).status, 503)
  assert.deepEqual((await loadPublicEdition()).content, initial)
  assert.equal((await loadPublicEdition()).connected, false)
  assert.equal(calls, 0)
})
test('same-origin mutations and admin boundaries', async () => {
  assert.equal((await send('desk')).status, 401)
  assert.equal((await send('photo', 'POST', new Uint8Array([1, 2, 3]))).status, 401)
  assert.equal((await send('login', 'POST', { password }, '', 'https://other.example')).status, 403)
  assert.equal((await send('login', 'POST', { password }, '', 'http://www.bcooks.com')).status, 403)
  assert.equal((await send('login', 'GET')).status, 405)
  assert.equal(calls, 0)
})
test('HMAC integrity, session rotation and server-side logout', async () => {
  const cookie = await signIn()
  const valid = request('desk', 'GET', undefined, cookie)
  assert.equal(await store.isAdmin(valid), true)
  const tampered = cookie.slice(0, -1) + (cookie.endsWith('A') ? 'B' : 'A')
  assert.equal((await send('desk', 'GET', undefined, tampered)).status, 401)
  process.env.BCOOKS_STUDIO_PASSWORD = randomBytes(32).toString('base64url')
  assert.equal(await store.isAdmin(valid), false)
  process.env.BCOOKS_STUDIO_PASSWORD = password
  const logout = await send('login', 'DELETE', undefined, cookie)
  assert.match(logout.headers.get('set-cookie'), /Max-Age=0/)
  assert.equal(await store.isAdmin(valid), false)
})
test('expiration is enforced by the server', async (t) => {
  const cookie = await signIn()
  const timestamp = Date.now()
  t.mock.method(Date, 'now', () => timestamp + 28801000)
  assert.equal((await send('desk', 'GET', undefined, cookie)).status, 401)
})
test('repeated failed sign-ins are blocked per visitor and time window', async (t) => {
  const timestamp = Date.now()
  t.mock.method(Date, 'now', () => timestamp)
  for (let i = 1; i <= 7; i++) assert.equal((await send('login', 'POST', { password: 'no' })).status, 401)
  const blocked = await send('login', 'POST', { password: 'no' })
  assert.equal(blocked.status, 429)
  assert.ok(Number(blocked.headers.get('retry-after')) > 0)
  assert.equal((await send('login', 'POST', { password })).status, 429)
  assert.equal((await send('login', 'POST', { password }, '', base, '192.0.2.2')).status, 200)
  t.mock.method(Date, 'now', () => timestamp + 2000000)
  await signIn()
  assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM totals').get().n, 1)
})
test('editorial writes use optimistic versions and reject invalid content', async () => {
  const cookie = await signIn()
  const desk = await (await send('desk', 'GET', undefined, cookie)).json()
  assert.equal(desk.version, 0)
  assert.equal(desk.canSignOut, true)
  const content = { ...desk.content, shortBio: "Bobby's first edit" }
  assert.equal((await send('desk', 'POST', { version: 0, content }, cookie)).status, 200)
  assert.equal((await send('desk', 'POST', { version: 0, content }, cookie)).status, 409)
  content.shortBio = 'Updated biography'
  assert.equal((await send('desk', 'POST', { version: 1, content }, cookie)).status, 200)
  assert.equal((await send('desk', 'POST', { version: 1, content }, cookie)).status, 409)
  const result = await loadPublicEdition()
  assert.equal(result.connected, true)
  assert.equal(result.content.shortBio, 'Updated biography')
  assert.equal(result.version, 2)
  assert.equal(
    (await send('desk', 'POST', { version: 2, content: { ...content, dishes: [] } }, cookie)).status,
    400,
  )
})
test('inquiry, activity, private inbox, status, deletion and limits', async () => {
  const input = {
    name: "O'Neal",
    topic: topics[0],
    email: 'guest@example.com',
    message: 'Could we arrange an interview?',
  }
  assert.equal((await send('inquire', 'POST', { ...input, website: 'bot' })).status, 400)
  const response = await send('inquire', 'POST', input)
  assert.equal(response.status, 201)
  assert.equal((await response.json()).preview, false)
  await send('event', 'POST', { key: 'view' })
  await send('event', 'POST', { key: 'view' })
  assert.equal((await send('event', 'POST', { key: 'unknown' })).status, 400)
  const cookie = await signIn()
  const desk = await (await send('desk', 'GET', undefined, cookie)).json()
  assert.deepEqual(desk.counts, { inquiry: 1, view: 2 })
  const [message] = desk.inquiries
  assert.equal(message.name, input.name)
  assert.equal(message.read, false)
  assert.equal((await send('desk', 'PATCH', { id: message.id, read: true }, cookie)).status, 200)
  assert.equal((await store.list())[0].read, true)
  assert.equal((await send('desk', 'DELETE', { id: message.id }, cookie)).status, 200)
  assert.equal((await store.list()).length, 0)
  for (let i = 0; i < 4; i++) assert.equal((await send('inquire', 'POST', input)).status, 201)
  assert.equal((await send('inquire', 'POST', input)).status, 429)
})
test('binary image round-trip, missing photo, type and size checks', async () => {
  const cookie = await signIn()
  const bytes = new Uint8Array([255, 216, 255, 12, 33, 255, 217])
  assert.equal((await send('photo', 'POST', new Uint8Array([1, 2, 3]), cookie)).status, 400)
  assert.equal((await send('photo', 'POST', new Uint8Array(1048577), cookie)).status, 400)
  assert.equal((await send('photo/' + randomUUID())).status, 404)
  const created = await send('photo', 'POST', bytes, cookie)
  assert.equal(created.status, 201)
  const key = (await created.json()).file.slice(5)
  const result = await send(key)
  assert.equal(result.headers.get('content-type'), 'image/jpeg')
  assert.deepEqual(new Uint8Array(await result.arrayBuffer()), bytes)
})
test('a storage outage gives a real error and never accepts an inquiry', async () => {
  globalThis.fetch = async () => new Response('internal database detail', { status: 503 })
  const r = await send('inquire', 'POST', {
    name: 'Chef',
    topic: topics[1],
    email: 'test@example.com',
    message: 'Kitchen event request',
  })
  assert.equal(r.status, 503)
  assert.doesNotMatch(await r.text(), /internal database detail/)
})

test('a database outage keeps the Instagram contact option available', async () => {
  globalThis.fetch = async () => new Response('', { status: 503 })
  const state = await loadPublicEdition()
  assert.equal(state.connected, false)
  assert.deepEqual(state.content, initial)
})
