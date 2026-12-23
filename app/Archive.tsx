'use client'
import { useState } from 'react'
import { films, count, ig, type Collection } from '@/lib/model'
import { Play } from './Play'
const formats = ['All', 'Features', 'Television', 'Recipes']
const files = [
  ['Media kit', 'Bobby-Stearns-Media-Kit.pdf', 'PDF · 2 pages'],
  ['Press sheet', 'Bobby-Stearns-Press.pdf', 'PDF · 1 page'],
  ['Digital card', 'Bobby-Stearns-Card.pdf', 'PDF · Mobile'],
  ['Save contact', 'Bobby-Stearns.vcf', 'vCard'],
]
const portraits = [
  ['bobby-stearns', 'At the stove'],
  ['project-01-image-01', 'The American Reserve'],
  ['project-01-avatar-03', 'At an event'],
]
function folded(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’'\-]/g, '')
}
function Bio({ text, kind }: { text: string; kind: string }) {
  const [copied, set] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      set('Copied')
    } catch {
      set('Select text to copy')
    }
    window.setTimeout(() => set(''), 3600)
  }
  return (
    <details className="bioDrop">
      <summary>
        {kind}
        <span className="plus" />
      </summary>
      <p>{text}</p>
      <button className="textLink" onClick={copy} aria-live="polite">
        {copied || 'Copy biography'}
      </button>
    </details>
  )
}
export default function Archive({
  content,
  showFilm,
}: {
  content: Collection
  showFilm: (n: number) => void
}) {
  const [q, search] = useState(''),
    [filter, choose] = useState('All'),
    [expanded, expand] = useState(false)
  const matches = content.press.filter(
    (p) =>
      (filter === 'All' || p.categories.includes(filter)) &&
      folded([p.title, p.outlet, p.year, ...p.categories, p.url.replace(/[-/_]/g, ' ')].join(' ')).includes(
        folded(q.trim()),
      ),
  )
  const limit = 8
  return (
    <>
      <section className="roomTop night" id="home">
        <div className="frame">
          <p className="kicker">Bobby Stearns &nbsp; / &nbsp; Kansas City</p>
          <h1>
            Media room<b>.</b>
          </h1>
          <div className="roomMenu">
            <a href="#watch">Watch</a>
            <a href="#archive">Press archive</a>
            <a href="#resources">Photos & bios</a>
            <a
              className="textLink"
              download
              href="/press/Bobby-Stearns-Media-Kit.pdf"
              onClick={() => count('download')}
            >
              Download media kit
            </a>
          </div>
        </div>
      </section>
      <section className="paper watchList" id="watch">
        <div className="frame">
          <div className="stack">
            {films.map((f, i) => (
              <button key={f.src} className={'broadcast cut' + i} onClick={() => showFilm(i)}>
                <span className="print">
                  <img src={f.poster} alt="" />
                  <span className="play">
                    <Play />
                  </span>
                </span>
                <span className="meta">
                  {f.show}
                  {f.duration ? '  /  ' + f.duration : ''}
                </span>
                <strong>{f.title}</strong>
                <span>{f.note}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="archive paper" id="archive">
        <div className="frame">
          <div className="sectionHead">
            <h2>
              Press archive<b>.</b>
            </h2>
            <label className="search">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="10" cy="10" r="7" />
                <path d="m15 15 6 6" />
              </svg>
              <input
                type="search"
                placeholder="Search by topic, outlet or year"
                aria-label="Search press"
                value={q}
                onChange={(e) => {
                  search(e.target.value)
                  expand(false)
                }}
              />
            </label>
          </div>
          <div className="formats" role="group" aria-label="Press categories">
            {formats.map((x) => (
              <button
                key={x}
                aria-pressed={filter === x}
                onClick={() => {
                  choose(x)
                  expand(false)
                }}
              >
                {x}
              </button>
            ))}
            <span aria-live="polite">
              {matches.length} {matches.length === 1 ? 'result' : 'results'}
            </span>
          </div>
          <ul className="archiveRows">
            {matches.slice(0, expanded ? undefined : limit).map((x, i) => (
              <li key={x.url + i}>
                <a onClick={() => count('press')} href={x.url} target="_blank" rel="noopener noreferrer">
                  <span className="publication">{x.outlet}</span>
                  <strong>{x.title}</strong>
                  <span>{x.year === 'Undated' ? 'Video' : x.year}</span>
                  <span className="coverIcon" />
                </a>
              </li>
            ))}
          </ul>
          {matches.length === 0 ? (
            <div className="notFound">
              <p>No stories found for this search.</p>
              <button
                className="textLink"
                onClick={() => {
                  search('')
                  choose('All')
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            matches.length > limit && (
              <button
                className="more"
                onClick={() => {
                  if (expanded) document.getElementById('archive')?.scrollIntoView()
                  else
                    requestAnimationFrame(() =>
                      document
                        .querySelector<HTMLAnchorElement>('.archiveRows li:nth-child(9) a')
                        ?.focus({ preventScroll: true }),
                    )
                  expand(!expanded)
                }}
                aria-expanded={expanded}
              >
                {expanded ? 'Show fewer' : 'Show all ' + matches.length}
                <span className="plus" />
              </button>
            )
          )}
        </div>
      </section>
      <section className="resources night" id="resources">
        <div className="frame">
          <p className="kicker">For editors & producers</p>
          <h2>
            Press kit<b>.</b>
          </h2>
          <div className="downloadSplit">
            <div>
              <Bio kind="On-air introduction" text={content.shortBio} />
              <Bio kind="Full biography" text={content.longBio} />
              {files.map(([title, file, meta]) => (
                <a key={file} href={'/press/' + file} onClick={() => count('download')} download>
                  <span>{title}</span>
                  <span className="meta">{meta}</span>
                </a>
              ))}
            </div>
            <div className="photoDownloads">
              {portraits.map(([f, name]) => (
                <a
                  key={f}
                  href={'/images/' + f + '.jpg'}
                  download={'Bobby-Stearns-' + name.replaceAll(' ', '-') + '.jpg'}
                  onClick={() => count('download')}
                >
                  <img loading="lazy" src={'/images/' + f + '-480.webp'} alt={name} />
                  <span>{name}</span>
                  <small>Download JPG</small>
                </a>
              ))}
              <p>
                Before publishing a photo,{' '}
                <a className="creditLink" href={ig} target="_blank" rel="noopener noreferrer">
                  ask Bobby
                </a>{' '}
                about credits and permission.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
