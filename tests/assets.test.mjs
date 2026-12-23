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
  for (const file of [...career, ...photoList('clips'), ...collection('dishes').map((item) => item.file)])
    images(file)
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
    text('app/globals.css')
  ).matchAll(/['"](\/(?:film|images|fonts)\/[a-zA-Z0-9_.-]+)['"]/g)) {
    assert.ok(existsSync(join(root, 'public', m[1])), m[1])
  }
})
