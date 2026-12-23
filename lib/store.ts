import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import type { Inquiry } from './model'

// Server-only production adapter. Credentials never cross the React boundary.
export const preview = false
const cookieName = '__Host-bcooks-studio'
const sessionSeconds = 8 * 3600
const windowMs = 15 * 60 * 1000
type Config = { connection: string; endpoint: string; password: string; secret: string }

function config(): Config | null {
  const {
    DATABASE_URL: connection,
    BCOOKS_STUDIO_PASSWORD: password,
    BCOOKS_SESSION_SECRET: secret,
  } = process.env
  if (!connection || !password || !secret || password === secret) return null
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(password) || !/^[a-f\d]{64}$/i.test(secret)) return null
  if (new Set(password).size < 12 || new Set(secret.toLowerCase()).size < 10) return null
  try {
    const url = new URL(connection)
    if (
      !['postgres:', 'postgresql:'].includes(url.protocol) ||
      !url.username ||
      !url.password ||
      url.pathname.length < 2 ||
      url.hash ||
      (url.port && url.port !== '5432') ||
      !/^ep-[a-z0-9-]+(?:\.[a-z0-9-]+)+\.neon\.tech$/.test(url.hostname)
    )
      return null
    // Same region endpoint used by Neon’s HTTP driver for password connections.
    return {
      connection,
      endpoint: 'https://' + url.hostname.replace(/^[^.]+\./, 'api.') + '/sql',
      password,
      secret,
    }
  } catch {
    return null
  }
}

export function ready() {
  return config() !== null
}

async function query(sql: string, ...params: string[]): Promise<string[][]> {
  const env = config()
  if (!env) throw new Error('Studio is not configured.')
  const response = await fetch(env.endpoint, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(9000),
    headers: {
      'Content-Type': 'application/json',
      'Neon-Connection-String': env.connection,
      'Neon-Raw-Text-Output': 'true',
      'Neon-Array-Mode': 'true',
    },
    body: JSON.stringify({ query: sql, params }),
  })
  if (!response.ok) throw new Error('Storage request failed.')
  const result = await response.json()
  if (!Array.isArray(result?.rows) || !result.rows.every(Array.isArray))
    throw new Error('Invalid storage response.')
  return result.rows
}

export async function read(key: string) {
  const [row] = await query('SELECT value, version FROM records WHERE key=$1', key)
  return row ? { value: row[0], version: Number(row[1]) } : null
}
export async function save(key: string, value: string, version: number) {
  const rows =
    version === 0
      ? await query(
          'INSERT INTO records(key,value) VALUES($1,$2) ON CONFLICT(key) DO NOTHING RETURNING version',
          key,
          value,
        )
      : await query(
          'UPDATE records SET value=$2, version=version+1 WHERE key=$1 AND version=$3 RETURNING version',
          key,
          value,
          String(version),
        )
  return rows.length === 1
}
export async function remove(key: string) {
  await query('DELETE FROM records WHERE key=$1', key)
}
export async function list() {
  const rows = await query(
    "SELECT value FROM records WHERE key LIKE 'i:%' ORDER BY (value::jsonb ->> 'created') DESC LIMIT 400",
  )
  return rows.map(([value]) => JSON.parse(value) as Inquiry)
}
export async function stats() {
  const rows = await query("SELECT key, count FROM totals WHERE key NOT LIKE 'limit:%'")
  return Object.fromEntries(rows.map(([key, count]) => [key, Number(count)]))
}
export async function bump(key: string) {
  if (key.startsWith('limit:')) return rate(key, 1)
  const [[count]] = await query(
    'INSERT INTO totals(key,count) VALUES($1,1) ON CONFLICT(key) DO UPDATE SET count=totals.count+1 RETURNING count',
    key,
  )
  return Number(count)
}
async function rate(key: string, amount: 0 | 1) {
  const now = Date.now()
  const [[count]] = await query(
    `WITH expired AS (DELETE FROM totals WHERE expires_at < $4 AND key <> $1)
    INSERT INTO totals(key,count,expires_at) VALUES($1,$2,$3)
    ON CONFLICT(key) DO UPDATE SET count=totals.count+excluded.count RETURNING count`,
    key,
    String(amount),
    String(now + 2 * windowMs),
    String(now),
  )
  const n = Number(count)
  if (!Number.isSafeInteger(n) || n < 0) throw new Error('Rate limit unavailable.')
  return n
}
export async function upload(id: string, bytes: ArrayBuffer) {
  await query(
    "INSERT INTO photos(id,data) VALUES($1,decode($2,'base64'))",
    id,
    Buffer.from(bytes).toString('base64'),
  )
}
export async function download(id: string) {
  const [row] = await query("SELECT encode(data,'base64') FROM photos WHERE id=$1", id)
  return row ? Uint8Array.from(Buffer.from(row[0], 'base64')) : null
}

function mac(env: Config, value: string) {
  return createHmac('sha256', Buffer.from(env.secret, 'hex')).update(value).digest('base64url')
}
function same(a: string, b: string) {
  const digest = (s: string) => createHash('sha256').update(s).digest()
  return timingSafeEqual(digest(a), digest(b))
}
function sign(env: Config, body: string) {
  return mac(env, 'bcooks-session-v1.' + body + '.' + env.password)
}
function sessionKey(r: Request, env: Config) {
  const entry = r.headers
    .get('cookie')
    ?.split(';')
    .map((s) => s.trim())
    .find((s) => s.startsWith(cookieName + '='))
  const token = entry?.slice(cookieName.length + 1)
  if (!token || !/^\d{10}\.[A-Za-z0-9_-]{32}\.[A-Za-z0-9_-]{43}$/.test(token)) return null
  const [expires, nonce, signature] = token.split('.')
  if (!same(signature, sign(env, expires + '.' + nonce)) || Number(expires) <= Date.now() / 1000) return null
  return mac(env, 'db.' + nonce)
}
export async function isAdmin(request: Request) {
  const env = config()
  if (!env) return false
  const key = sessionKey(request, env)
  if (!key) return false
  return (
    (
      await query(
        'SELECT token_hash FROM studio_sessions WHERE token_hash=$1 AND expires_at>$2',
        key,
        String(Date.now()),
      )
    ).length === 1
  )
}
export function validOrigin(r: Request) {
  const host = r.headers.get('host') || new URL(r.url).host
  const origin = r.headers.get('origin')
  if (origin === 'https://' + host) return true
  return /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) && origin === 'http://' + host
}
function reply(body: object, status: number, token?: string, retry?: number) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store' })
  if (token !== undefined) {
    headers.set(
      'Set-Cookie',
      cookieName +
        '=' +
        token +
        '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' +
        (token ? sessionSeconds : 0),
    )
  }
  if (retry) headers.set('Retry-After', String(retry))
  return Response.json(body, { status, headers })
}

export async function login(request: Request) {
  const env = config()
  if (!env) return reply({ error: 'Studio unavailable.' }, 503)
  if (!validOrigin(request)) return reply({ error: 'Sign in from the website.' }, 403)
  if (request.method === 'DELETE') {
    const key = sessionKey(request, env)
    if (key) await query('DELETE FROM studio_sessions WHERE token_hash=$1', key)
    return reply({ ok: true }, 200, '')
  }
  if (request.method !== 'POST') return reply({ error: 'Method unavailable.' }, 405)
  const data = await request.json()
  const password = typeof data?.password === 'string' ? data.password : ''
  const match = same(password, env.password)
  const windowId = Math.floor(Date.now() / windowMs)
  const ip = request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || 'local'
  const key = 'limit:login:' + mac(env, windowId + ':' + ip)
  const failures = await rate(key, match ? 0 : 1)
  if (failures >= 8) {
    const retry = Math.ceil(((windowId + 1) * windowMs - Date.now()) / 1000)
    return reply(
      { error: 'Too many attempts. Please wait before trying again.' },
      429,
      undefined,
      Math.max(1, retry),
    )
  }
  if (!match) return reply({ error: 'Sign-in failed.' }, 401)
  const nonce = randomBytes(24).toString('base64url')
  const expires = Math.floor(Date.now() / 1000) + sessionSeconds
  const body = expires + '.' + nonce
  await query(
    `WITH expired AS (DELETE FROM studio_sessions WHERE expires_at <= $3)
    INSERT INTO studio_sessions(token_hash,expires_at) VALUES($1,$2)`,
    mac(env, 'db.' + nonce),
    String(expires * 1000),
    String(Date.now()),
  )
  return reply({ ok: true }, 200, body + '.' + sign(env, body))
}
