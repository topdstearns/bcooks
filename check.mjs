import {readFileSync,statSync,readdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
const read = name => readFileSync(join('dist',name),'utf8')
const html = read('index.html')
const css = read('style.css')
const js = read('portfolio.js')
execFileSync(process.execPath,['--check','dist/portfolio.js'])
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length,'Duplicate HTML IDs')
for(const [,id] of html.matchAll(/(?:aria-labelledby|aria-controls)="([^" ]+)"/g)){
  if(!id.includes('.')&&!id.includes('/')&&!id.includes('#')) assert(ids.includes(id))
}
const refs=new Set([...html.matchAll(/(?:href|src)="([^"]+)"/g),...css.matchAll(/url\('([^']+)'\)/g)].map(m=>m[1]))
for(const ref of refs){
 if(ref.startsWith('#')) assert(ids.includes(ref.slice(1)),ref)
 else if (ref.startsWith('https://')) new URL(ref)
 else assert(statSync(join('dist',ref)).size>0,ref)
}
for(const filename of readdirSync('dist/assets')){
 assert(refs.has('assets/'+filename), 'Unexpected asset '+filename)
}
for (const m of html.matchAll(/<img [^>]*>/g)) assert(/alt=".+?"/.test(m[0]),'Missing alternative text')
assert(!/libfile_|[a-z]:\\\\|127\.0\.0\.1|localhost/.test(html+js),'Check for private references')
assert(!readdirSync('dist').includes('qa.html'),'Remove test page')
const data=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])
assert.equal(data.mainEntity.name,'Bobby Stearns')
assert.equal(data.mainEntity.sameAs[0],'https://www.instagram.com/bobbycookskc/')
assert(readFileSync('dist/assets/Bobby-Stearns-Press.pdf').subarray(0,5).toString()==='%PDF-')
const dishes=html.match(/class="plate"/g).length
const mentions=new Set([...html.matchAll(/class="story-link" href="(.+?)"/g)].map(m=>m[1]))
console.log('Checked',refs.size,'references,',dishes,'plates,',mentions.size,'unique press links and the downloadable PDF.')
