// Use a loopback-only instance of the built app. Check both Vercel host kinds
// without a real database, DNS mutation, or contact with either hostname.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { get } from 'node:http'
import { createServer } from 'node:net'
import { setTimeout as wait } from 'node:timers/promises'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'

assert.ok(existsSync('.next/BUILD_ID'), 'Run npm run build first.')
const host = '127.0.0.1'
const listener = createServer().listen(0, host)
await once(listener, 'listening')
const { port } = listener.address()
listener.close()
await once(listener, 'close')
const nextBin = createRequire(import.meta.url).resolve('next/dist/bin/next')
const server = spawn(process.execPath, [nextBin, 'start', '--hostname', host, '--port', String(port)], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: '1',
    NODE_ENV: 'production',
    VERCEL_ENV: 'production',
    DATABASE_URL: '',
    BCOOKS_SESSION_SECRET: '',
    BCOOKS_STUDIO_PASSWORD: '',
  },
})
function read(domain, path, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = get({ host, port, path, headers: { host: domain, ...headers }, timeout: 12000 }, (r) => {
      const chunks = []
      r.on('data', (c) => chunks.push(c))
      r.on('end', () =>
        resolve({ status: r.statusCode, body: Buffer.concat(chunks).toString('utf8'), headers: r.headers }),
      )
    })
    req.on('timeout', () => req.destroy(new Error('Local app timed out.')))
    req.on('error', reject)
  })
}
try {
  for (let i = 0; i < 60; i++) {
    try {
      await read('localhost', '/robots.txt')
      break
    } catch (e) {
      if (i === 59 || server.exitCode !== null) throw e
      await wait(200)
    }
  }
  for (const domain of ['www.bcooks.com', 'bcooks.com', 'preview.vercel.app']) {
    const preview = domain.endsWith('vercel.app')
    for (const path of ['/', '/media', '/studio']) {
      const page = await read(domain, path)
      if (path === '/studio') {
        assert.equal(page.status, 307)
        assert.equal(page.headers.location, '/')
        assert.equal(page.headers['x-robots-tag'], 'noindex, nofollow')
        continue
      }
      assert.equal(page.status, 200)
      const instagram = [
        ...page.body.matchAll(/<a [^>]*href="https:\/\/www\.instagram\.com\/bobbycookskc\/"[^>]*>/g),
      ].map((m) => m[0])
      for (const name of ['inquire', 'circleLink']) {
        const link = instagram.find((tag) => tag.includes('class="' + name + '"'))
        assert.ok(link && link.includes('Instagram') && link.includes('noopener noreferrer'), name)
      }
      assert.doesNotMatch(page.body, /<form|data-counts="enabled"|Save test inquiry/)
      if (path === '/') {
        for (const anchor of ['portfolio', 'chef', 'food', 'story', 'press', 'contact'])
          assert.ok(page.body.includes('id="' + anchor + '"'))
      }
      const hidden = preview
      assert.ok(
        page.body.includes(
          'name="robots" content="' + (hidden ? 'noindex, nofollow' : 'index, follow') + '"',
        ),
      )
      assert.equal(page.body.includes('rel="canonical"'), !hidden)
      if (!hidden)
        assert.ok(
          page.body.includes(
            'rel="canonical" href="https://www.bcooks.com' + (path === '/' ? '' : path) + '"',
          ),
        )
    }
    const robots = await read(domain, '/robots.txt')
    const sitemap = await read(domain, '/sitemap.xml')
    assert.equal(robots.status, 200)
    assert.equal(sitemap.status, 200)
    assert.equal(robots.body.includes('Sitemap: https://www.bcooks.com/sitemap.xml'), !preview)
    assert.equal(sitemap.body.includes('<loc>https://www.bcooks.com/media</loc>'), !preview)
    assert.doesNotMatch(sitemap.body, /studio/)
    assert.equal((await read(domain, '/api/desk')).status, 503)
  }
  const domain = 'www.bcooks.com'
  assert.match((await read(domain, '/film/en.vtt')).body, /^WEBVTT/)
  assert.match(
    (await read(domain, '/press/Bobby-Stearns-Media-Kit.pdf')).headers['content-type'],
    /^application\/pdf/,
  )
  assert.equal((await read(domain, '/film/polly.mp4', { range: 'bytes=0-99' })).status, 206)
  assert.equal((await read(domain, '/en/work')).headers.location, '/')
  assert.equal((await read(domain, '/blog/archive')).headers.location, '/media')
  for (const image of ['bobby-stearns', 'img-01', 'project-01-avatar-02']) {
    const previous = await read(domain, '/assets/' + image + '.jpg')
    assert.equal(previous.status, 308)
    assert.equal(previous.headers.location, '/images/' + image + '.jpg')
  }
  assert.equal(
    (await read(domain, '/assets/Bobby-Stearns-Press.pdf')).headers.location,
    '/press/Bobby-Stearns-Press.pdf',
  )
  for (const ext of ['.jpg', '-480.webp', '-960.webp']) {
    assert.equal((await read(domain, '/images/project-01-avatar-05' + ext)).status, 200)
  }
  console.log('Passed local production and preview host checks, media, redirects and unconfigured studio.')
} finally {
  if (server.exitCode === null) server.kill('SIGTERM')
}
