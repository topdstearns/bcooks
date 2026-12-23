'use client'

import { useState, useEffect, useRef } from 'react'
import { films, count, ig, type Collection, type Story } from '@/lib/model'
import { Play } from './Play'

const formats = ['All', 'Features', 'Television', 'Recipes']
const files = [
  ['Media kit', 'Bobby-Stearns-Media-Kit.pdf', 'PDF · 2 pages'],
  ['Press sheet', 'Bobby-Stearns-Press.pdf', 'PDF · 1 page'],
  ['Kitchen notes', 'Bobby-Stearns-Kitchen-Notes.pdf', 'PDF · 5 cards'],
  ['Digital card', 'Bobby-Stearns-Card.pdf', 'PDF · Mobile'],
  ['Save contact', 'Bobby-Stearns.vcf', 'vCard'],
]
const portraits = [
  ['bobby-stearns', 'At the stove', '1335 × 1584'],
  ['project-01-image-01', 'The American Reserve', '1440 × 1088'],
  ['project-01-avatar-03', 'At an event', '1440 × 1440'],
]
const outside = { target: '_blank', rel: 'noopener noreferrer' }
const limit = 8

function folded(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}
function matchesQuery(item: Story, q: string, filter: string) {
  if (filter !== 'All' && !item.categories.includes(filter)) return false
  const terms = folded(q).split(' ')
  const corpus = folded(
    [
      item.outlet,
      item.title,
      item.year,
      ...item.categories,
      item.url.split('?')[0],
      item.outlet === 'Kansas City Live' ? 'KSHB 41' : '',
    ].join(' '),
  )
  return terms.every((term) => corpus.includes(term))
}
function credit(item: Story) {
  return (
    [item.outlet, item.year === 'Undated' ? '' : item.year, item.title].filter(Boolean).join('   /   ') +
    '\n' +
    item.url
  )
}
function address(q: string, format: string) {
  const url = new URL('/media', window.location.origin)
  if (q.trim()) url.searchParams.set('q', q.trim())
  if (format !== 'All') url.searchParams.set('format', format)
  url.hash = 'archive'
  return url.href
}
function ClipIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      stroke="currentColor"
      fill="none"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 15H4c-.7 0-1-.4-1-1V4c0-.7.3-1 1-1h10c.7 0 1 .3 1 1v1" />
      <rect x="8" y="8" width="13" height="13" rx="2" />
    </svg>
  )
}
export function Copy({
  label,
  name,
  get,
  compact = false,
}: {
  label: string
  name?: string
  get: () => string
  compact?: boolean
}) {
  const [copied, set] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const box = useRef<HTMLTextAreaElement>(null)
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  async function copy() {
    const value = get()
    try {
      await navigator.clipboard.writeText(value)
      window.clearTimeout(timer.current)
      set(true)
      timer.current = window.setTimeout(() => set(false), 2200)
    } catch {
      if (!modal.current || !box.current) return
      box.current.value = value
      modal.current.showModal()
      box.current.focus()
      box.current.select()
    }
  }
  return (
    <>
      <button
        className={'pr-copy' + (compact ? ' pr-one' : '')}
        onClick={copy}
        data-copied={copied || undefined}
        title={name ? label + ' · ' + name : label}
        aria-label={name ? label + ' for ' + name : undefined}
      >
        {copied ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 12 9 18 21 5" />
          </svg>
        ) : (
          <ClipIcon />
        )}
        <span aria-live="polite">{copied ? 'Copied' : label}</span>
      </button>
      <dialog className="pr-manual" aria-label="Copy text" ref={modal}>
        <p>Select the text and copy it.</p>
        <textarea aria-label="Text to copy" readOnly ref={box} rows={5} />
        <button className="filled" onClick={() => modal.current?.close()}>
          Done
        </button>
      </dialog>
    </>
  )
}
function Bio({ text, kind }: { text: string; kind: string }) {
  return (
    <details className="bioDrop">
      <summary>
        {kind}
        <span className="plus" />
      </summary>
      <p>{text}</p>
      <Copy
        get={() => text}
        label={kind === 'On-air introduction' ? 'Copy introduction' : 'Copy biography'}
      />
    </details>
  )
}
function ProducerBrief({ items, bio }: { items: Story[]; bio: string }) {
  function save() {
    const text = [
      'BOBBY STEARNS   /   PRESS BRIEF',
      'ON-AIR INTRODUCTION',
      bio,
      'INTERVIEWS & PHOTO CREDITS\n' + ig,
      'PRESS KIT\nhttps://www.bcooks.com/media#resources',
      'SOURCES   /   ' + items.length,
      ...items.map(credit),
    ].join('\n\n')
    const url = URL.createObjectURL(new Blob([text + '\n'], { type: 'text/plain;charset=utf-8' }))
    const link = document.createElement('a')
    link.download = 'Bobby-Stearns-Press-Brief.txt'
    link.href = url
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 20_000)
    count('download')
  }
  return (
    <button className="pr-brief" onClick={save}>
      Download brief <span>TXT</span>
    </button>
  )
}
function PressIndex({ content }: { content: Collection }) {
  const [q, search] = useState(''),
    [filter, choose] = useState('All'),
    [expanded, expand] = useState(false)
  const field = useRef<HTMLInputElement>(null)
  const matches = content.press.filter((row) => matchesQuery(row, q, filter))
  const filtered = q.trim() !== '' || filter !== 'All'
  useEffect(() => {
    function restore() {
      const { search: params, hash } = window.location
      const query = new URLSearchParams(params)
      const text = (query.get('q') || '').slice(0, 110)
      const format = formats.find((x) => x.toLowerCase() === query.get('format')?.toLowerCase()) || 'All'
      search(text)
      choose(format)
      expand(false)
      if (!hash && (text || format !== 'All'))
        document.getElementById('archive')?.scrollIntoView({ behavior: 'instant' })
    }
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  function change(text: string, format: string) {
    search(text)
    choose(format)
    expand(false)
    const url = new URL(window.location.href)
    if (text.trim()) url.searchParams.set('q', text.trim())
    else url.searchParams.delete('q')
    if (format !== 'All') url.searchParams.set('format', format)
    else url.searchParams.delete('format')
    url.hash = 'archive'
    try {
      window.history.replaceState(window.history.state, '', url.href)
    } catch {
      /* Search stays available with restricted history. */
    }
  }
  function clear() {
    change('', 'All')
    field.current?.focus({ preventScroll: true })
  }
  function more() {
    if (expanded) document.getElementById('archive')?.scrollIntoView()
    else
      requestAnimationFrame(() =>
        document.querySelector<HTMLAnchorElement>('.pr-rows li:nth-child(' + (limit + 1) + ') a')?.focus(),
      )
    expand(!expanded)
  }
  return (
    <section className="archive paper" id="archive" aria-labelledby="press-head">
      <div className="frame">
        <div className="sectionHead">
          <h2 id="press-head">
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
              aria-label="Search press"
              type="search"
              ref={field}
              placeholder="Search a dish, outlet or year"
              autoComplete="off"
              maxLength={110}
              value={q}
              onChange={(e) => change(e.target.value, filter)}
            />
          </label>
        </div>
        <div className="pr-tools">
          <div className="formats" role="group" aria-label="Press categories">
            {formats.map((x) => (
              <button key={x} aria-pressed={filter === x} onClick={() => change(q, x)}>
                {x}
              </button>
            ))}
          </div>
          <div className="pr-result">
            <span role="status">
              {matches.length} {matches.length === 1 ? 'result' : 'results'}
            </span>
            {filtered && (
              <button className="pr-clear" onClick={clear}>
                Clear filters
              </button>
            )}
            <Copy key={q + filter} get={() => address(q, filter)} label="Copy results link" />
          </div>
        </div>
        <ul className="pr-rows" id="press-list">
          {matches.slice(0, expanded ? undefined : limit).map((item) => (
            <li key={item.url}>
              <a href={item.url} onClick={() => count('press')} {...outside}>
                <span className="pr-outlet">{item.outlet}</span>
                <strong>{item.title}</strong>
                <span className="pr-date">{item.year === 'Undated' ? 'Video' : item.year}</span>
              </a>
              <Copy compact label="Copy source" name={item.title} get={() => credit(item)} />
            </li>
          ))}
        </ul>
        {matches.length === 0 ? (
          <div className="notFound">
            <p>No matches. Try “burger”, “KMBC” or “2026”.</p>
          </div>
        ) : (
          <>
            {matches.length > limit && (
              <button className="more" aria-expanded={expanded} aria-controls="press-list" onClick={more}>
                {expanded ? 'Show fewer' : 'Show all ' + matches.length}
                <span className="plus" />
              </button>
            )}
            <div className="pr-desk">
              <div>
                <h3>Producer’s brief</h3>
                <p>
                  Bobby’s on-air introduction, contact details and{' '}
                  {matches.length === 1
                    ? 'the matching source'
                    : 'all ' + matches.length + ' matching sources'}{' '}
                  in one text file.
                </p>
              </div>
              <ProducerBrief items={matches} bio={content.shortBio} />
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default function Archive({
  content,
  showFilm,
}: {
  content: Collection
  showFilm: (n: number) => void
}) {
  return (
    <div className="pr">
      <section className="roomTop night" id="home">
        <div className="frame">
          <p className="kicker">Bobby Stearns &nbsp; / &nbsp; Kansas City</p>
          <div className="pr-lead">
            <h1>
              Media room<b>.</b>
            </h1>
            <a
              className="pr-pass"
              href="/press/Bobby-Stearns-Media-Kit.pdf"
              download
              onClick={() => count('download')}
              aria-label="Download media kit"
            >
              <span className="pr-band">
                Press kit <span>PDF</span>
              </span>
              <span className="pr-slip">
                <img src="/film/portrait-loop.webp" alt="" />
                <span>
                  Bobby Stearns<small>Executive chef</small>
                </span>
              </span>
              <span className="pr-get">Download media kit</span>
            </a>
          </div>
          <div className="roomMenu">
            <a href="#watch">Watch</a>
            <a href="#archive">Press archive</a>
            <a href="#resources">Photos & bios</a>
          </div>
        </div>
      </section>
      <section className="paper watchList" id="watch" aria-label="Watch Bobby">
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
      <PressIndex content={content} />
      <section className="resources night" id="resources" aria-labelledby="pr-kit">
        <div className="frame">
          <p className="kicker">For editors & producers</p>
          <h2 id="pr-kit">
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
              {portraits.map(([f, name, size]) => (
                <a
                  key={f}
                  href={'/images/' + f + '.jpg'}
                  download={'Bobby-Stearns-' + name.replaceAll(' ', '-') + '.jpg'}
                  onClick={() => count('download')}
                >
                  <img loading="lazy" src={'/images/' + f + '-480.webp'} alt={name} />
                  <span>{name}</span>
                  <small>Download JPG</small>
                  <em>{size}</em>
                </a>
              ))}
              <p>
                For interviews, photo credits and permission to publish,{' '}
                <a className="creditLink" href={ig} {...outside}>
                  contact Bobby on Instagram
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
