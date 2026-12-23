import { z } from 'zod'
import { topics, events, initial } from '@/lib/model'
import { loadEdition } from '@/lib/data'
import * as db from '@/lib/store'
export const dynamic = 'force-dynamic'
const string = (n: number) => z.string().trim().min(1).max(n)
const id = z.string().uuid()
const siteData = z.object({
  version: z.number().int().nonnegative(),
  content: z.object({
    dishes: z
      .array(
        z.object({
          title: string(90),
          subtitle: string(150),
          story: string(700),
          alt: string(240),
          file: string(160).refine(
            (v) =>
              initial.dishes.some((d) => d.file === v) ||
              (/^\/api\/photo\//.test(v) && id.safeParse(v.slice(11)).success),
          ),
          technique: string(64),
          details: z.array(string(70)).length(3),
        }),
      )
      .min(1)
      .max(30),
    press: z
      .array(
        z.object({
          title: string(180),
          outlet: string(80),
          year: z.string().regex(/^(?:[12]\d{3}|Undated)$/),
          url: string(700).url().startsWith('https://'),
          categories: z
            .array(z.enum(['Features', 'Television', 'Recipes']))
            .min(1)
            .max(3),
        }),
      )
      .max(150),
    shortBio: string(650),
    longBio: string(2500),
  }),
})
const inquiry = z.object({
  name: string(90),
  email: string(254).email(),
  topic: z.string().refine((v) => topics.includes(v)),
  message: string(2400).min(8),
  website: z.literal('').optional(),
})
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
const error = (message: string, status = 400) => json({ error: message }, status)
async function dispatch(r: Request) {
  const url = new URL(r.url),
    path = url.pathname.replace(/\/$/, '').slice(5),
    method = r.method
  if (method !== 'GET') {
    if (!db.validOrigin(r)) return error('Please submit through the website.', 403)
    if (
      path !== 'photo' &&
      method !== 'DELETE' &&
      !r.headers.get('content-type')?.startsWith('application/json')
    )
      return error('JSON required.', 415)
    if (Number(r.headers.get('content-length')) > (path === 'photo' ? 1048576 : 380000))
      return error('Please reduce the file size.', 413)
  }
  if (!db.ready()) return error('The inbox is offline. Please contact Bobby via Instagram.', 503)
  if (path === 'login') return db.login(r)
  if (path === 'event' && method === 'POST') {
    const key = z.enum(events).parse(((await r.json()) as { key: string }).key)
    await db.bump(key)
    return json({ ok: true })
  }
  if (path === 'inquire' && method === 'POST') {
    const message = inquiry.parse(await r.json())
    const { name, email, topic, message: body } = message
    const uuid = crypto.randomUUID()
    if (!db.preview) {
      const visitor = r.headers.get('x-vercel-forwarded-for') || email.toLowerCase()
      const windowId = Math.floor(Date.now() / 900000)
      const limitKey =
        'limit:' +
        windowId +
        ':' +
        [
          ...new Uint8Array(
            await crypto.subtle.digest('SHA-256', new TextEncoder().encode(visitor + windowId)),
          ),
        ]
          .slice(0, 10)
          .join('.')
      if ((await db.bump(limitKey)) > 5) return error('Please wait before sending another inquiry.', 429)
    }
    const saved = await db.save(
      'i:' + uuid,
      JSON.stringify({
        id: uuid,
        name,
        email,
        topic,
        message: body,
        read: false,
        created: new Date().toISOString(),
      }),
      0,
    )
    if (!saved) return error('The message could not be saved.', 503)
    await db.bump('inquiry').catch(() => {})
    return json({ ok: true, preview: db.preview }, 201)
  }
  if (path.startsWith('photo/') && method === 'GET') {
    const image = await db.download(id.parse(path.slice(6)))
    if (!image) return error('Photo unavailable.', 404)
    return new Response(image, {
      headers: {
        'Content-Type': 'image/jpeg',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=86400',
      },
    })
  }
  if (!(await db.isAdmin(r))) return error('Sign in to the studio.', 401)
  if (path === 'photo' && method === 'POST') {
    const bytes = await r.arrayBuffer(),
      view = new Uint8Array(bytes)
    if (
      bytes.byteLength > 1048576 ||
      view[0] !== 255 ||
      view[1] !== 216 ||
      view[2] !== 255 ||
      view.at(-2) !== 255 ||
      view.at(-1) !== 217
    )
      return error('Choose a JPEG under 1 MB.')
    const uuid = crypto.randomUUID()
    await db.upload(uuid, bytes)
    return json({ file: '/api/photo/' + uuid }, 201)
  }
  if (path !== 'desk') return error('Unknown endpoint.', 404)
  if (method === 'GET') {
    const [editorial, inquiries, counts] = await Promise.all([loadEdition(), db.list(), db.stats()])
    return json({ ...editorial, counts, inquiries, canSignOut: !db.preview })
  }
  if (method === 'POST') {
    const { version, content } = siteData.parse(await r.json())
    const ok = await db.save('editorial', JSON.stringify(content), version)
    return ok
      ? json({ version: version + 1 })
      : error('Content changed elsewhere. Export your edits and reload.', 409)
  }
  const arg = (await r.json()) as { id: string; read?: boolean },
    key = 'i:' + id.parse(arg.id)
  if (method === 'DELETE') {
    await db.remove(key)
    return json({ ok: true })
  }
  if (method === 'PATCH') {
    const row = await db.read(key)
    if (!row) return error('Inquiry no longer available.', 404)
    const ok = await db.save(
      key,
      JSON.stringify({ ...JSON.parse(row.value), read: z.boolean().parse(arg.read) }),
      row.version,
    )
    return ok ? json({ ok: true }) : error('Reload to see the latest message.', 409)
  }
  return error('Unknown action.', 405)
}
async function handler(request: Request) {
  try {
    return await dispatch(request)
  } catch (e) {
    if (e instanceof z.ZodError) {
      const issue = e.issues[0]
      return error('Check ' + issue.path.join(' · ') + '. ' + issue.message)
    }
    if (e instanceof SyntaxError) return error('Invalid form data.')
    return error('Could not reach the studio. Please try again.', 503)
  }
}
export { handler as GET, handler as POST, handler as PATCH, handler as DELETE }
