'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import './studio.css'
import Wordmark from '../Wordmark'

type Dish = {
  file: string
  title: string
  subtitle: string
  story: string
  details: string[]
  technique: string
  alt: string
}
type Story = { title: string; outlet: string; year: string; url: string; categories: string[] }
type Inquiry = {
  id: string
  name: string
  email: string
  topic: string
  message: string
  created: string
  read: boolean
}
type Portfolio = { dishes: Dish[]; press: Story[]; shortBio: string; longBio: string }
type Desk = {
  version: number
  content: Portfolio
  inquiries: Inquiry[]
  counts: Record<string, number>
  canSignOut?: boolean
}

const sections = ['Plates', 'Press', 'Bio', 'Inbox', 'Activity'] as const
type Section = (typeof sections)[number]
const formats = ['Features', 'Television', 'Recipes']
const metrics = [
  ['view', 'Page views'],
  ['dish', 'Plate opens'],
  ['film', 'Film plays'],
  ['press', 'Press clicks'],
  ['download', 'Downloads'],
  ['inquiry', 'Inquiries'],
]
const blankDish = (): Dish => ({
  file: '',
  title: '',
  subtitle: '',
  story: '',
  details: ['', '', ''],
  technique: '',
  alt: '',
})
const blankStory = (): Story => ({
  title: '',
  outlet: '',
  year: String(new Date().getFullYear()),
  url: '',
  categories: ['Features'],
})

class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message)
  }
}

async function api<T>(url: string, method = 'GET', data?: unknown, signal?: AbortSignal): Promise<T> {
  const raw = data instanceof Blob
  const response = await fetch(url, {
    method,
    signal,
    cache: 'no-store',
    credentials: 'same-origin',
    headers: data === undefined ? {} : { 'Content-Type': raw ? 'image/jpeg' : 'application/json' },
    body: data === undefined ? undefined : raw ? data : JSON.stringify(data),
  })
  const result = (await response.json().catch(() => null)) as { error?: string } | null
  if (!response.ok) {
    throw new RequestError(
      response.status,
      typeof result?.error === 'string'
        ? result.error
        : 'The studio could not complete that request. Please try again.',
    )
  }
  if (!result && response.status !== 204)
    throw new Error('The studio returned an unexpected response. Please try again.')
  return result as T
}

function photoPath(file: string) {
  if (/^\/api\/photo\/[\w-]+$/.test(file)) return file
  return /^[\w.-]+\.(jpe?g|png|webp|avif)$/i.test(file) ? '/images/' + file : ''
}
function safeLink(value: string) {
  try {
    const url = new URL(value.trim())
    return /^https:\/\//.test(value.trim()) && !!url.hostname && !url.username && !url.password
  } catch {
    return false
  }
}
function messageOf(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
async function preparePhoto(file: File): Promise<Blob> {
  if (file.type && !/^image\/(jpeg|jpg|png|webp|avif|heic|heif)$/i.test(file.type)) {
    throw new Error('Choose a photo in JPEG, PNG, WebP, AVIF or a supported phone format.')
  }
  const image = new Image()
  const url = URL.createObjectURL(file)
  const canvas = document.createElement('canvas')
  try {
    image.src = url
    try {
      await image.decode()
    } catch {
      throw new Error('This device could not open that image. Try a JPEG or PNG copy.')
    }
    if (!image.naturalHeight || !image.naturalWidth) throw new Error('Choose a different picture.')
    const painter = canvas.getContext('2d')
    if (!painter) throw new Error('Photo resizing is unavailable in this browser.')
    const length = Math.max(image.naturalWidth, image.naturalHeight)
    for (let side = Math.min(length, 1800); side > 0; side = Math.floor(side * 0.78)) {
      canvas.width = Math.max(1, Math.round((image.naturalWidth * side) / length))
      canvas.height = Math.max(1, Math.round((image.naturalHeight * side) / length))
      painter.fillStyle = '#fff'
      painter.fillRect(0, 0, canvas.width, canvas.height)
      painter.drawImage(image, 0, 0, canvas.width, canvas.height)
      for (const quality of [0.92, 0.84, 0.74]) {
        const data = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', quality),
        )
        if (data && data.type === 'image/jpeg' && data.size <= 1_000_000) return data
      }
      if (side < 450) break
    }
    throw new Error('This photo could not be compressed. Try a smaller JPEG.')
  } finally {
    canvas.width = canvas.height = 0
    URL.revokeObjectURL(url)
  }
}
type Issue = { section: Section; index: number; field: string; message: string }
function validate(content: Portfolio): Issue | undefined {
  const filled = (s: string, limit: number) => s.trim().length > 0 && s.length <= limit
  const { dishes, press } = content
  for (const [index, dish] of dishes.entries()) {
    const problem = (field: string, message: string): Issue => ({
      section: 'Plates',
      index,
      field,
      message: (dish.title.trim() || 'New plate') + ' · ' + message,
    })
    if (!photoPath(dish.file)) return problem('photo', 'Choose a photo for this plate.')
    for (const [name, label, limit] of [
      ['title', 'dish name', 90],
      ['subtitle', 'subtitle', 150],
      ['story', 'plate story', 700],
      ['technique', 'technique', 64],
      ['alt', 'description of the photo', 240],
    ] as const) {
      if (!filled(dish[name], limit))
        return problem(name, 'Add a ' + label + ' of up to ' + limit + ' characters.')
    }
    for (let n = 0; n < 3; n++) {
      if (!filled(dish.details[n] || '', 70)) return problem('detail' + n, 'Fill in all three plate details.')
    }
  }
  for (const [index, story] of press.entries()) {
    const problem = (field: string, message: string): Issue => ({
      section: 'Press',
      index,
      field,
      message: (story.title.trim() || 'New press entry') + ' · ' + message,
    })
    if (!filled(story.title, 180)) return problem('title', 'Add the story title.')
    if (!filled(story.outlet, 80)) return problem('outlet', 'Name the publication or station.')
    if (!/^(?:[12]\d{3}|Undated)$/.test(story.year.trim()))
      return problem('year', 'Enter a four-digit year or Undated.')
    if (!safeLink(story.url) || !filled(story.url, 700)) return problem('url', 'Add a full HTTPS link.')
    if (!story.categories.length || !story.categories.every((v) => formats.includes(v)))
      return problem('categories', 'Choose at least one press section.')
  }
  if (!filled(content.shortBio, 650))
    return {
      section: 'Bio',
      index: 0,
      field: 'shortBio',
      message: 'Add a short biography of up to 650 characters.',
    }
  if (!filled(content.longBio, 2500))
    return {
      section: 'Bio',
      index: 0,
      field: 'longBio',
      message: 'Add a full biography of up to 2,500 characters.',
    }
}
function clean(content: Portfolio): Portfolio {
  return {
    shortBio: content.shortBio.trim(),
    longBio: content.longBio.trim(),
    dishes: content.dishes.map((d) => ({
      ...d,
      title: d.title.trim(),
      subtitle: d.subtitle.trim(),
      story: d.story.trim(),
      details: d.details.map((v) => v.trim()),
      technique: d.technique.trim(),
      alt: d.alt.trim(),
    })),
    press: content.press.map((p) => ({
      ...p,
      title: p.title.trim(),
      outlet: p.outlet.trim(),
      url: p.url.trim(),
      year: p.year.trim(),
    })),
  }
}
function dateText(value: string) {
  const date = new Date(value)
  return isNaN(date.getTime())
    ? ''
    : date.toLocaleString('en-US', {
        timeZone: 'America/Chicago',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short',
      })
}

function Field({
  name,
  label,
  value,
  change,
  max,
  rows,
  hint,
  type = 'text',
}: {
  name: string
  label: string
  value: string
  change: (v: string) => void
  max: number
  rows?: number
  hint?: string
  type?: 'text' | 'url'
}) {
  const common = {
    id: 'st-' + name,
    value,
    required: true,
    maxLength: max,
    placeholder: hint,
    autoComplete: 'off',
  }
  return (
    <label className="st-field">
      <span>
        {label}
        {rows || value.length > max * 0.8 ? (
          <small>
            {value.length} / {max}
          </small>
        ) : null}
      </span>
      {rows ? (
        <textarea {...common} rows={rows} onChange={(e) => change(e.target.value)} />
      ) : (
        <input {...common} type={type} spellCheck={type !== 'url'} onChange={(e) => change(e.target.value)} />
      )}
    </label>
  )
}
function Search({ label, value, change }: { label: string; value: string; change: (v: string) => void }) {
  return (
    <div className="st-search">
      <svg
        width="19"
        height="19"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="6.5" />
        <path d="m15 15 6 6" />
      </svg>
      <input
        aria-label={label}
        type="search"
        placeholder={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </div>
  )
}
function Rail({
  items,
  active,
  select,
  label,
}: {
  items: { id: string; title: string; detail: string; file?: string; unread?: boolean }[]
  active: string
  select: (id: string) => void
  label: string
}) {
  return (
    <>
      <label className="st-chooser">
        {label}
        <select value={active} onChange={(e) => select(e.target.value)}>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.unread ? 'Unread · ' : ''}
              {item.title} — {item.detail}
            </option>
          ))}
        </select>
      </label>
      <div className="st-list" aria-label={label} role="group">
        {items.map((item) => (
          <button
            type="button"
            className="st-item"
            key={item.id}
            onClick={() => select(item.id)}
            aria-pressed={active === item.id}
          >
            {item.file !== undefined && (
              <span className="st-thumb">
                {photoPath(item.file) && <img alt="" src={photoPath(item.file)} loading="lazy" />}
              </span>
            )}
            <span className="st-text">
              <b>{item.title}</b>
              <small>
                {item.unread && <strong>Unread · </strong>}
                {item.detail}
              </small>
            </span>
          </button>
        ))}
      </div>
    </>
  )
}
function Title({ name, children, action }: { name: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="st-intro">
      <div>
        <h1>
          {name}
          <i>.</i>
        </h1>
        <p>{children}</p>
      </div>
      {action}
    </div>
  )
}
function Mark() {
  return (
    <span className="st-mark">
      <Wordmark />
    </span>
  )
}

export default function Studio() {
  const [desk, setDesk] = useState<Desk | null>(null)
  const [draft, setDraft] = useState<Portfolio | null>(null)
  const [locked, setLocked] = useState(false)
  const [password, setPassword] = useState('')
  const [section, setSection] = useState<Section>('Plates')
  const [busy, setBusy] = useState('Loading')
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [conflict, setConflict] = useState(false)
  const [plate, setPlate] = useState(0)
  const [entry, setEntry] = useState(0)
  const [storySearch, setStorySearch] = useState('')
  const [mailSearch, setMailSearch] = useState('')
  const [mailId, setMailId] = useState('')
  const [onlyUnread, setOnlyUnread] = useState(false)
  const photoPicker = useRef<HTMLInputElement>(null)
  const working = useRef(false)
  const dirty =
    !!draft && !!desk && draft !== desk.content && JSON.stringify(draft) !== JSON.stringify(desk.content)

  const apply = useCallback((data: Desk) => {
    setDesk(data)
    setDraft(data.content)
    setConflict(false)
    setLocked(false)
    setPlate(0)
    setEntry(0)
    setStorySearch('')
    setError('')
    setStatus('')
  }, [])
  const report = useCallback((e: unknown) => {
    if (e instanceof RequestError && e.status === 401) {
      setLocked(true)
      setPassword('')
      setError('')
    } else setError(messageOf(e))
  }, [])
  useEffect(() => {
    const controller = new AbortController()
    api<Desk>('/api/desk', 'GET', undefined, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) apply(data)
      })
      .catch((err) => {
        if (!controller.signal.aborted) report(err)
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy('')
      })
    return () => controller.abort()
  }, [apply, report])
  useEffect(() => {
    if (!dirty && !['Uploading', 'Saving'].includes(busy)) return
    const prevent = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', prevent)
    return () => window.removeEventListener('beforeunload', prevent)
  }, [dirty, busy])

  async function run(label: string, work: () => Promise<void>) {
    if (working.current) return
    working.current = true
    setBusy(label)
    setError('')
    setStatus('')
    try {
      await work()
    } catch (e) {
      if (label === 'Saving' && e instanceof RequestError && e.status === 409) setConflict(true)
      else report(e)
    } finally {
      setBusy('')
      working.current = false
    }
  }
  function refresh(discard = false) {
    if (dirty && discard && !window.confirm('Discard your unsaved changes and load the latest portfolio?'))
      return
    void run('Refreshing', async () => {
      const current = await api<Desk>('/api/desk')
      if (!dirty || discard) apply(current)
      else if (desk) {
        if (current.version !== desk.version) setConflict(true)
        setDesk({ ...desk, counts: current.counts, inquiries: current.inquiries })
      }
      setStatus(discard ? 'Latest portfolio loaded.' : 'Inbox and totals refreshed.')
    })
  }
  function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void run('Signing in', async () => {
      try {
        await api('/api/login', 'POST', { password })
      } catch (e) {
        setPassword('')
        setError(
          e instanceof RequestError && e.status === 401 ? 'Check your password and try again.' : messageOf(e),
        )
        return
      }
      setPassword('')
      const current = await api<Desk>('/api/desk')
      if (dirty && desk) {
        setLocked(false)
        setDesk({
          ...desk,
          inquiries: current.inquiries,
          counts: current.counts,
          canSignOut: current.canSignOut,
        })
        if (current.version !== desk.version) setConflict(true)
        else setStatus('Your draft is still here. Review and save again.')
      } else apply(current)
    })
  }
  function logout() {
    if (!desk?.canSignOut || (dirty && !window.confirm('Discard your unsaved changes and sign out?'))) return
    void run('Signing out', async () => {
      await api('/api/login', 'DELETE')
      setDesk(null)
      setDraft(null)
      setLocked(true)
      setConflict(false)
      setSection('Plates')
      setMailId('')
      setMailSearch('')
      setOnlyUnread(false)
    })
  }
  if (locked || !desk || !draft)
    return (
      <main className="studio st-gate">
        <div className="st-login">
          <div className="st-loginbrand">
            <Mark />
            <a href="/" target="_blank" rel="noopener noreferrer">
              View site
            </a>
          </div>
          <p className="st-kicker">Private studio</p>
          <h1>
            {locked ? 'Sign in' : error ? 'Studio offline' : 'Opening studio'}
            <i>.</i>
          </h1>
          {locked && (
            <form onSubmit={login}>
              {dirty && <p>Sign in again to continue editing. Your changes are still in this tab.</p>}
              <label className="st-field">
                <span>Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button className="st-btn st-accent" disabled={!!busy} type="submit">
                {busy ? busy + '…' : 'Open studio'}
              </button>
            </form>
          )}
          {error && (
            <p role="alert" className="st-alert">
              {error}
            </p>
          )}
          {!locked && error && (
            <button className="st-btn" disabled={!!busy} onClick={() => refresh()}>
              Retry
            </button>
          )}
        </div>
      </main>
    )

  const site = desk,
    content = draft
  const dish = content.dishes[plate]
  const unread = site.inquiries.filter((item) => !item.read).length
  const pressMatches = content.press
    .map((p, index) => ({ ...p, index }))
    .filter((p) =>
      [p.title, p.outlet, p.year, ...p.categories]
        .join(' ')
        .toLowerCase()
        .includes(storySearch.toLowerCase().trim()),
    )
  const activeStory = pressMatches.find((p) => p.index === entry) ?? pressMatches[0]
  const mail = site.inquiries.filter(
    (m) =>
      (!onlyUnread || !m.read) &&
      [m.name, m.topic, m.email, m.message].join(' ').toLowerCase().includes(mailSearch.toLowerCase().trim()),
  )
  const selected = mail.find((m) => m.id === mailId) ?? mail[0]
  const mailAddress =
    selected && /^[^\s@]+@[^\s@]+$/.test(selected.email)
      ? 'mailto:' +
        selected.email.split('@').map(encodeURIComponent).join('@') +
        '?subject=' +
        encodeURIComponent('Re: ' + selected.topic.replace(/[\r\n]/g, ' '))
      : ''
  function change(update: Partial<Portfolio>) {
    setDraft({ ...content, ...update })
    setError('')
    setStatus('')
  }
  function updateDish(update: Partial<Dish>) {
    change({ dishes: content.dishes.map((item, n) => (n === plate ? { ...item, ...update } : item)) })
  }
  function move(offset: number) {
    const dishes = content.dishes.slice(),
      at = plate + offset
    if (at < 0 || at >= dishes.length) return
    dishes.splice(at, 0, ...dishes.splice(plate, 1))
    change({ dishes })
    setPlate(at)
  }
  function addDish() {
    if (content.dishes.length >= 30) return
    setPlate(content.dishes.length)
    change({ dishes: [...content.dishes, blankDish()] })
    requestAnimationFrame(() => document.getElementById('st-photo')?.focus())
  }
  function removeDish() {
    if (
      content.dishes.length < 2 ||
      !window.confirm(
        'Remove “' + (dish.title || 'New plate') + '” from the gallery? This takes effect when you save.',
      )
    )
      return
    change({ dishes: content.dishes.filter((_, n) => n !== plate) })
    setPlate(Math.min(plate, content.dishes.length - 2))
  }
  function upload(file: File) {
    void run('Uploading', async () => {
      const data = await preparePhoto(file)
      const result = await api<{ file: string }>('/api/photo', 'POST', data)
      if (!photoPath(result.file)) throw new Error('The photo did not upload. Please try again.')
      updateDish({ file: result.file, alt: '' })
      setStatus('Photo uploaded. Add a description and save to update the gallery.')
      requestAnimationFrame(() => document.getElementById('st-alt')?.focus())
    })
  }
  function updateStory(update: Partial<Story>) {
    if (!activeStory) return
    if (storySearch) {
      setEntry(activeStory.index)
      setStorySearch('')
    }
    change({
      press: content.press.map((item, n) => (n === activeStory.index ? { ...item, ...update } : item)),
    })
  }
  function addStory() {
    if (content.press.length >= 150) return
    setEntry(0)
    setStorySearch('')
    change({ press: [blankStory(), ...content.press] })
    requestAnimationFrame(() => document.getElementById('st-title')?.focus())
  }
  function removeStory() {
    if (
      !activeStory ||
      !window.confirm(
        'Remove “' + (activeStory.title || 'New entry') + '” from press? This takes effect when you save.',
      )
    )
      return
    change({ press: content.press.filter((_, n) => n !== activeStory.index) })
    setEntry(Math.max(0, activeStory.index - 1))
  }
  function save() {
    if (!dirty || conflict || busy) return
    const issue = validate(content)
    if (issue) {
      setStatus('')
      setError(issue.message)
      setSection(issue.section)
      if (issue.section === 'Plates') setPlate(issue.index)
      if (issue.section === 'Press') {
        setEntry(issue.index)
        setStorySearch('')
      }
      requestAnimationFrame(() => document.getElementById('st-' + issue.field)?.focus())
      return
    }
    void run('Saving', async () => {
      const next = clean(content)
      const result = await api<{ version: number }>('/api/desk', 'POST', {
        version: site.version,
        content: next,
      })
      setDesk({ ...site, version: result.version, content: next })
      setDraft(next)
      setStatus('Saved. Open the site to see your changes.')
    })
  }
  function exportContent() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = 'bcooks-' + (dirty ? 'draft-' : '') + new Date().toISOString().slice(0, 10) + '.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1500)
  }
  function mark(m: Inquiry) {
    void run('Updating', async () => {
      await api('/api/desk', 'PATCH', { id: m.id, read: !m.read })
      setDesk({
        ...site,
        inquiries: site.inquiries.map((item) => (item.id === m.id ? { ...item, read: !m.read } : item)),
      })
      setStatus(m.read ? 'Marked unread.' : 'Marked read.')
    })
  }
  function removeMail(m: Inquiry) {
    if (!window.confirm('Permanently delete the inquiry from ' + m.name + '? This cannot be undone.')) return
    void run('Deleting', async () => {
      await api('/api/desk', 'DELETE', { id: m.id })
      setDesk({ ...site, inquiries: site.inquiries.filter((item) => item.id !== m.id) })
      setMailId('')
      setStatus('Inquiry deleted.')
    })
  }

  const reloadButton = (
    <button className="st-btn st-outline" onClick={() => refresh()} disabled={!!busy}>
      Refresh
    </button>
  )
  return (
    <main className="studio">
      <div className="st-head">
        <div className="st-wrap st-row">
          <div className="st-brand">
            <Mark />
            <span>Private studio</span>
          </div>
          <div className="st-actions">
            <a className="st-link" href="/" target="_blank" rel="noopener noreferrer">
              View site
            </a>
            {site.canSignOut && (
              <button className="st-link" onClick={logout} disabled={!!busy}>
                Sign out
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="st-bar">
        <div className="st-wrap st-row">
          <nav className="st-tabs" aria-label="Studio sections">
            {sections.map((name) => (
              <button
                key={name}
                type="button"
                aria-current={section === name ? 'page' : undefined}
                disabled={!!busy}
                onClick={() => {
                  setSection(name)
                  setError('')
                  setStatus('')
                  window.scrollTo(0, 0)
                }}
              >
                {name}
                {name === 'Inbox' && unread > 0 && <span aria-label={unread + ' unread'}>{unread}</span>}
              </button>
            ))}
          </nav>
          <div className="st-actions st-save">
            <button
              className="st-link"
              onClick={exportContent}
              title="Download portfolio content without messages or photo files"
            >
              Export JSON
            </button>
            {dirty && (
              <button className="st-link" disabled={!!busy} onClick={() => refresh(true)}>
                Discard
              </button>
            )}
            <button className="st-btn st-accent" disabled={!dirty || !!busy || conflict} onClick={save}>
              {busy ? busy + '…' : dirty ? 'Save changes' : 'Saved'}
            </button>
          </div>
        </div>
        {conflict && (
          <div className="st-alert st-conflict" role="alert">
            <div className="st-wrap st-row">
              <div>Someone saved another version. Export your draft first if you want to keep it.</div>
              <button className="st-link" disabled={!!busy} onClick={() => refresh(true)}>
                Load latest version
              </button>
            </div>
          </div>
        )}
        {error && (
          <div role="alert" className="st-alert">
            <div className="st-wrap">{error}</div>
          </div>
        )}
        <div role="status">
          {status && !conflict && (
            <div className="st-status">
              <div className="st-wrap">{status}</div>
            </div>
          )}
        </div>
      </div>
      <div className="st-wrap st-main">
        <fieldset className="st-body" disabled={!!busy} aria-busy={!!busy}>
          {section === 'Plates' && (
            <>
              <Title
                name="Plates"
                action={
                  <button className="st-btn" disabled={content.dishes.length >= 30} onClick={addDish}>
                    Add plate
                  </button>
                }
              >
                {content.dishes.length} of 30 plates. Gallery order follows this list.
              </Title>
              <div className="st-split">
                <div className="st-rail">
                  <Rail
                    items={content.dishes.map((d, n) => ({
                      id: String(n),
                      title: d.title || 'New plate',
                      detail: d.subtitle || 'Add a subtitle',
                      file: d.file,
                    }))}
                    active={String(plate)}
                    select={(id) => setPlate(Number(id))}
                    label="Select a plate"
                  />
                </div>
                <div className="st-edit">
                  <div className="st-order">
                    <div className="st-actions">
                      <button className="st-link" onClick={() => move(-1)} disabled={plate === 0}>
                        Move earlier
                      </button>
                      <button
                        className="st-link"
                        onClick={() => move(1)}
                        disabled={plate === content.dishes.length - 1}
                      >
                        Move later
                      </button>
                    </div>
                    <button
                      className="st-link st-danger"
                      onClick={removeDish}
                      disabled={content.dishes.length === 1}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="st-plate">
                    <div>
                      <div className="st-photo">
                        {photoPath(dish.file) ? (
                          <img src={photoPath(dish.file)} alt={dish.alt} />
                        ) : (
                          <svg
                            width="48"
                            height="48"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            aria-hidden="true"
                          >
                            <rect width="19" height="16" x="2.5" y="4" rx="1" />
                            <circle cx="8" cy="9" r="1.7" />
                            <path d="m3 18 5-5 4 4 5-6 4 5" />
                          </svg>
                        )}
                      </div>
                      <input
                        ref={photoPicker}
                        type="file"
                        hidden
                        accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          e.target.value = ''
                          if (file) upload(file)
                        }}
                      />
                      <button
                        id="st-photo"
                        className="st-btn st-outline st-full"
                        onClick={() => photoPicker.current?.click()}
                      >
                        {busy === 'Uploading' ? 'Uploading…' : dish.file ? 'Replace photo' : 'Choose photo'}
                      </button>
                      <p className="st-hint">
                        Photos are resized to 1,800 pixels or less and saved as JPEGs.
                      </p>
                    </div>
                    <div className="st-stack">
                      <Field
                        name="title"
                        label="Dish name"
                        value={dish.title}
                        change={(title) => updateDish({ title })}
                        max={90}
                      />
                      <Field
                        name="subtitle"
                        label="Subtitle"
                        value={dish.subtitle}
                        change={(subtitle) => updateDish({ subtitle })}
                        max={150}
                      />
                      <Field
                        name="technique"
                        label="Technique"
                        value={dish.technique}
                        change={(technique) => updateDish({ technique })}
                        max={64}
                      />
                      <Field
                        name="alt"
                        label="Photo description"
                        value={dish.alt}
                        change={(alt) => updateDish({ alt })}
                        max={240}
                        rows={3}
                        hint="Describe the plate for someone who can’t see it."
                      />
                    </div>
                  </div>
                  <div className="st-trio">
                    {dish.details.map((detail, i) => (
                      <Field
                        key={i}
                        name={'detail' + i}
                        label={'Detail ' + (i + 1)}
                        value={detail}
                        max={70}
                        change={(v) => updateDish({ details: dish.details.map((d, j) => (j === i ? v : d)) })}
                      />
                    ))}
                  </div>
                  <Field
                    name="story"
                    label="Plate story"
                    value={dish.story}
                    change={(story) => updateDish({ story })}
                    max={700}
                    rows={5}
                  />
                </div>
              </div>
            </>
          )}
          {section === 'Press' && (
            <>
              <Title
                name="Press"
                action={
                  <button className="st-btn" disabled={content.press.length >= 150} onClick={addStory}>
                    Add story
                  </button>
                }
              >
                {content.press.length} of 150 stories. Each story can appear in several sections.
              </Title>
              <div className="st-split">
                <div className="st-rail">
                  <Search label="Find a title, outlet or year" value={storySearch} change={setStorySearch} />
                  {activeStory && (
                    <Rail
                      items={pressMatches.map((p) => ({
                        id: String(p.index),
                        title: p.title || 'New story',
                        detail: [p.outlet, p.year].filter(Boolean).join(' · '),
                      }))}
                      active={String(activeStory.index)}
                      select={(id) => setEntry(Number(id))}
                      label="Select a story"
                    />
                  )}
                </div>
                {activeStory ? (
                  <div className="st-edit">
                    <div className="st-order">
                      {safeLink(activeStory.url) ? (
                        <a
                          className="st-link"
                          href={activeStory.url.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Open original
                        </a>
                      ) : (
                        <span>New story</span>
                      )}
                      <button className="st-link st-danger" onClick={removeStory}>
                        Remove
                      </button>
                    </div>
                    <Field
                      name="title"
                      label="Story title"
                      value={activeStory.title}
                      change={(title) => updateStory({ title })}
                      max={180}
                    />
                    <div className="st-pair">
                      <Field
                        name="outlet"
                        label="Publication or station"
                        value={activeStory.outlet}
                        change={(outlet) => updateStory({ outlet })}
                        max={80}
                      />
                      <Field
                        name="year"
                        label="Year or Undated"
                        value={activeStory.year}
                        change={(year) => updateStory({ year })}
                        max={7}
                      />
                    </div>
                    <Field
                      name="url"
                      label="Link"
                      value={activeStory.url}
                      change={(url) => updateStory({ url })}
                      max={700}
                      type="url"
                      hint="https://"
                    />
                    <fieldset className="st-sections">
                      <legend>Show under</legend>
                      <div className="st-actions">
                        {formats.map((format, i) => (
                          <label key={format} className="st-check">
                            <input
                              type="checkbox"
                              id={i === 0 ? 'st-categories' : undefined}
                              checked={activeStory.categories.includes(format)}
                              onChange={(e) =>
                                updateStory({
                                  categories: e.target.checked
                                    ? [...activeStory.categories, format]
                                    : activeStory.categories.filter((name) => name !== format),
                                })
                              }
                            />
                            {format}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  </div>
                ) : (
                  <p className="st-empty">{storySearch ? 'No matching stories.' : 'Add your first story.'}</p>
                )}
              </div>
            </>
          )}
          {section === 'Bio' && (
            <>
              <Title name="Biography">Two lengths for introductions and press requests.</Title>
              <div className="st-bios">
                <Field
                  name="shortBio"
                  label="Short biography"
                  value={content.shortBio}
                  change={(shortBio) => change({ shortBio })}
                  max={650}
                  rows={7}
                />
                <Field
                  name="longBio"
                  label="Full biography"
                  value={content.longBio}
                  change={(longBio) => change({ longBio })}
                  max={2500}
                  rows={14}
                />
              </div>
            </>
          )}
          {section === 'Inbox' && (
            <>
              <Title name="Inbox" action={reloadButton}>
                {unread} unread · {site.inquiries.length} total. Inbox actions take effect immediately.
              </Title>
              <div className="st-split">
                <div className="st-rail">
                  <Search label="Search messages" value={mailSearch} change={setMailSearch} />
                  <label className="st-check">
                    <input
                      type="checkbox"
                      checked={onlyUnread}
                      onChange={(e) => setOnlyUnread(e.target.checked)}
                    />
                    Unread only
                  </label>
                  {selected && (
                    <Rail
                      label="Select a message"
                      items={mail.map((m) => ({
                        id: m.id,
                        title: m.name,
                        detail: m.topic + ' · ' + dateText(m.created),
                        unread: !m.read,
                      }))}
                      active={selected.id}
                      select={setMailId}
                    />
                  )}
                </div>
                {selected ? (
                  <article className="st-edit st-message">
                    <div>
                      <p className="st-kicker">{selected.topic}</p>
                      <h2>{selected.name}</h2>
                      <p>{selected.email}</p>
                      <p className="st-hint">{dateText(selected.created)}</p>
                    </div>
                    <p className="st-letter">{selected.message}</p>
                    <div className="st-actions">
                      {mailAddress && (
                        <a className="st-btn" href={mailAddress}>
                          Reply by email
                        </a>
                      )}
                      <button className="st-link" onClick={() => mark(selected)}>
                        Mark {selected.read ? 'unread' : 'read'}
                      </button>
                      <button className="st-link st-danger" onClick={() => removeMail(selected)}>
                        Delete
                      </button>
                    </div>
                  </article>
                ) : (
                  <p className="st-empty">
                    {mailSearch
                      ? 'No messages match that search.'
                      : onlyUnread
                        ? 'You’re all caught up.'
                        : 'New inquiries will appear here.'}
                  </p>
                )}
              </div>
            </>
          )}
          {section === 'Activity' && (
            <>
              <Title name="Activity" action={reloadButton}>
                Totals count actions. One visitor can contribute more than once.
              </Title>
              <dl className="st-counts">
                {metrics.map(([id, label]) => (
                  <div key={id}>
                    <dt>{label}</dt>
                    <dd>{(site.counts[id] ?? 0).toLocaleString('en-US')}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </fieldset>
      </div>
    </main>
  )
}
