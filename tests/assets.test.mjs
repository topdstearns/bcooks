import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
const root = fileURLToPath(new URL('../', import.meta.url))
const text = (name) => readFileSync(join(root, name), 'utf8')
const collection = (name) => JSON.parse(text('lib/content/' + name + '.json'))
const images = (filename) => {
  assert.ok(filename.endsWith('.jpg'))
  for (const ext of ['.jpg', '-480.webp', '-960.webp']) {
    const path = join(root, 'public/images', filename.slice(0, -4) + ext)
    assert.ok(existsSync(path), path)
    const head = readFileSync(path)
    if (ext === '.jpg') assert.equal(head.readUInt16BE(), 0xffd8)
    else assert.equal(head.subarray(8, 12).toString(), 'WEBP')
  }
}
test('every career milestone, dish and homepage shot has three image sizes', () => {
  const page = text('app/Portfolio.tsx')
  const photoList = (key) =>
    [...page.match(new RegExp('const ' + key + ' = \\[([^\\]]+)\\]'))[1].matchAll(/'([^']+\.jpg)'/g)].map(
      (m) => m[1],
    )
  const career = photoList('careerPhotos')
  assert.equal(career.length, collection('career').length)
  for (const file of [...career, ...collection('dishes').map((item) => item.file)]) images(file)
})
test('press items have unique HTTPS destinations, all resources are present', () => {
  const press = collection('press')
  assert.equal(new Set(press.map((x) => x.url)).size, press.length)
  for (const row of [...press, ...collection('career'), ...collection('recipes')])
    assert.equal(new URL(row.url).protocol, 'https:')
  const archive = text('app/Archive.tsx')
  for (const m of archive.matchAll(/'(Bobby-Stearns[\w.-]+\.(?:pdf|vcf))'/g))
    assert.ok(existsSync(join(root, 'public/press', m[1])))
  for (const m of (
    archive +
    text('app/Portfolio.tsx') +
    text('lib/model.ts') +
    text('app/globals.css') +
    text('app/Front.tsx') +
    text('app/edition.css') +
    text('app/Features.tsx') +
    text('app/features.css')
  ).matchAll(/['"](\/(?:film|images|fonts)\/[a-zA-Z0-9_.-]+)['"]/g)) {
    assert.ok(existsSync(join(root, 'public', m[1])), m[1])
  }
})
test('all film chapters and captions have ordered times inside the master', () => {
  for (const [file, total] of [
    ['chapters', 5],
    ['en', 34],
  ]) {
    const vtt = text('public/film/' + file + '.vtt')
    let end = 0
    const times = [...vtt.matchAll(/^(\d+:\d+:\d+\.\d+) --> (\d+:\d+:\d+\.\d+)/gm)]
    assert.equal(times.length, total)
    const seconds = (s) => s.split(':').reduce((n, p) => 60 * n + Number(p), 0)
    for (const [, from, to] of times) {
      assert.ok(seconds(from) >= end && seconds(to) > seconds(from))
      end = seconds(to)
    }
    assert.ok(end <= 68.434)
    if (file === 'chapters') {
      for (const cue of [13.03, 36.79, 51.19]) assert.ok(times.some(([, t]) => seconds(t) === cue))
    }
  }
})
test('five-page kitchen deck and press PDFs have valid file headers', () => {
  for (const file of ['Card', 'Press', 'Media-Kit', 'Kitchen-Notes']) {
    const bytes = readFileSync(join(root, 'public/press/Bobby-Stearns-' + file + '.pdf'))
    assert.equal(bytes.subarray(0, 5).toString(), '%PDF-')
    if (file === 'Kitchen-Notes')
      assert.equal((bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length, 5)
  }
})
test('all milestone and recipe sources are available in the bundled press list', () => {
  const urls = new Set(collection('press').map((x) => x.url))
  for (const row of [...collection('career'), ...collection('recipes')])
    assert.ok(urls.has(row.url), row.title)
})
test('the cover preserves the opening frame and includes two alternate portraits', () => {
  const cover = text('app/Front.tsx')
  const frames = [...cover.matchAll(/src: '([^']+\.webp)',\s+width: (\d+),\s+height: (\d+)/g)]
  assert.equal(frames.length, 3)
  assert.equal(frames[0][1], '/film/portrait-loop.webp')
  assert.equal(Number(frames[0][2]) * 5, Number(frames[0][3]) * 4)
  assert.doesNotMatch(cover, /clipPath|halftone|fadePrint/)
  for (const [, src, w, h] of frames) {
    const data = readFileSync(join(root, 'public', src))
    assert.equal(data.subarray(8, 12).toString(), 'WEBP')
    const frame = data.indexOf('VP8 ')
    assert.ok(frame >= 12)
    assert.equal(data.readUInt16LE(frame + 14) & 0x3fff, Number(w))
    assert.equal(data.readUInt16LE(frame + 16) & 0x3fff, Number(h))
  }
})
