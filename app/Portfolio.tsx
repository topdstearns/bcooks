'use client'

import { useState, useRef, useEffect, useId, type ReactNode, type FormEvent } from 'react'
import { count, ig, photo, films, topics, type Collection, type Dish } from '@/lib/model'
import career from '@/lib/content/career.json'
import recipes from '@/lib/content/recipes.json'
import Wordmark from './Wordmark'
import Archive from './Archive'
import { Play } from './Play'

const ext = { target: '_blank', rel: 'noopener noreferrer' }
const clips = ['bobby-stearns.jpg', 'img-10.jpg', 'project-01-avatar-02.jpg']
const sceneLabels = ['At the stove', 'Charred octopus', 'Plating at the pass']
const seconds = [12, 5.5, 6]
const careerPhotos = [
  'project-01-image-02.jpg',
  'project-01-avatar-03.jpg',
  'img-01.jpg',
  'project-01-avatar-02.jpg',
  'project-01-image-01.jpg',
  'bobby-stearns.jpg',
  'project-01-avatar-05.jpg',
  'project-01-avatar-02.jpg',
]
const descriptions = [
  'Bobby working at a prep table',
  'Bobby serving food at a community event',
  'Grilled watermelon',
  'Bobby finishing a plate at Ophelia’s',
  'Bobby outside the Ambassador Hotel',
  'Bobby at the stove',
  'Bobby at Breakfast with Champions',
  'Bobby in a black chef coat plating dinner',
]
function InstagramIcon() {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
    >
      <rect x="2.7" y="2.7" width="18.6" height="18.6" rx="5.5" />
      <circle cx="12" cy="12" r="4.4" />
      <circle cx="17.65" cy="6.5" r=".5" />
    </svg>
  )
}
function ContactLink({ footer = false, onOpen }: { footer?: boolean; onOpen?: () => void }) {
  return (
    <a
      href={ig}
      className={footer ? 'circleLink' : 'inquire'}
      {...ext}
      onClick={onOpen}
      title="Message Bobby on Instagram"
      aria-label={
        footer ? 'Instagram · Message Bobby about press, collaborations or events' : 'Inquiries via Instagram'
      }
    >
      {footer ? (
        <>
          Instagram
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            width="17"
            height="17"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 17 17 3M4 3h13v13" />
          </svg>
        </>
      ) : (
        <>
          Inquiries
          <InstagramIcon />
        </>
      )}
    </a>
  )
}
function Pic({
  file,
  alt,
  sizes = '(max-width:700px) 86vw, 36vw',
  priority = false,
}: {
  file: string
  alt: string
  sizes?: string
  priority?: boolean
}) {
  const src = photo(file)
  return (
    <picture>
      {!file.startsWith('/') && !priority && (
        <source
          type="image/webp"
          sizes={sizes}
          srcSet={src.replace('.jpg', '-480.webp') + ' 480w, ' + src.replace('.jpg', '-960.webp') + ' 960w'}
        />
      )}
      <img
        alt={alt}
        src={src}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  )
}
function Header({ inquire, media }: { inquire?: () => void; media: boolean }) {
  const [open, set] = useState(false),
    [moved, scroll] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (open) document.querySelector<HTMLAnchorElement>('#menu a')?.focus({ preventScroll: true })
    const check = () => scroll(scrollY > 50)
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        set(false)
        btn.current?.focus()
      }
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('keydown', close)
    }
  }, [open])
  return (
    <header
      className={'mast ' + (moved ? 'fixed ' : '') + (open ? 'open ' : '') + (media ? 'solid' : '')}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
    >
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="bar frame">
        <a className="brand" aria-label="Bcooks home" href={media ? '/' : '#home'} onClick={() => set(false)}>
          <Wordmark />
        </a>
        <nav id="menu" aria-label="Main" onClick={() => set(false)}>
          <a href="/#food">The food</a>
          <a href="/#story">His story</a>
          <a href="/media" aria-current={media ? 'page' : undefined}>
            Media room
          </a>
          <a className="mobileIG" href={ig} {...ext}>
            Instagram
          </a>
        </nav>
        <div className="actions">
          {inquire ? (
            <>
              <a className="insta" href={ig} aria-label="Bobby on Instagram" {...ext}>
                <InstagramIcon />
              </a>
              <button
                className="inquire"
                onClick={() => {
                  set(false)
                  inquire()
                }}
              >
                Inquiries
                <span className="plus" />
              </button>
            </>
          ) : (
            <ContactLink onOpen={() => set(false)} />
          )}
          <button
            className="menuBtn"
            ref={btn}
            aria-controls="menu"
            aria-expanded={open}
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => set(!open)}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
    </header>
  )
}
function Hero({ play, busy }: { play: () => void; busy: boolean }) {
  const [n, scene] = useState(0),
    [running, run] = useState(false),
    [hidden, hide] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const changed = () => run(!reduced.matches)
    const check = () =>
      hide(document.hidden || Boolean(ref.current && ref.current.getBoundingClientRect().bottom < 0))
    changed()
    check()
    reduced.addEventListener('change', changed)
    window.addEventListener('scroll', check, { passive: true })
    document.addEventListener('visibilitychange', check)
    return () => {
      window.removeEventListener('scroll', check)
      document.removeEventListener('visibilitychange', check)
      reduced.removeEventListener('change', changed)
    }
  }, [])
  const moving = running && !hidden && !busy
  useEffect(() => {
    if (!moving || !matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setTimeout(() => scene((n + 1) % clips.length), seconds[n] * 1000)
    return () => window.clearTimeout(id)
  }, [moving, n])
  return (
    <section
      ref={ref}
      className={'hero scene' + n + (moving ? ' moving' : '')}
      id="home"
      aria-label="Bobby Stearns"
    >
      <div className="cinema" aria-hidden="true">
        {clips.map((f, i) => (
          <div key={f} className={'shot shot' + i + (i === n ? ' on' : '')}>
            <img src={photo(f)} alt="" fetchPriority={i === 0 ? 'high' : 'low'} />
          </div>
        ))}
        <div className="shade" />
      </div>
      <div className="frame heroBody">
        <div className="identity">
          <p className="kicker heroRole">
            Executive chef <i /> Kansas City, MO
          </p>
          <h1>
            <span className="first">
              <span>Bobby</span>
              <i className="knifeSeal" aria-hidden="true" />
            </span>{' '}
            <span className="last">
              <span>
                Stearns<b>.</b>
              </span>
            </span>
          </h1>
          <button onClick={play} className="watch">
            <span className="play">
              <Play />
            </span>
            <span>
              Watch Bobby cook
              <small>
                Great Day KC <i /> 03:58
              </small>
            </span>
          </button>
        </div>
        <div className="sceneControls" role="group" aria-label="Kitchen photographs">
          {clips.map((item, index) => (
            <button
              key={item}
              className="sceneSelect"
              aria-pressed={n === index}
              aria-label={'Show ' + sceneLabels[index]}
              onClick={() => {
                scene(index)
                run(false)
              }}
            >
              <img src={'/images/' + item.replace('.jpg', '-480.webp')} alt="" />
              {index === n && (
                <span
                  className="timeLine"
                  onAnimationEnd={() => scene((index + 1) % clips.length)}
                  style={{ animationDuration: seconds[n] + 's' }}
                />
              )}
            </button>
          ))}
          <button
            className="pause"
            aria-label={running ? 'Pause slideshow' : 'Play slideshow'}
            onClick={() => run(!running)}
          >
            {running ? <span /> : <Play />}
          </button>
        </div>
      </div>
    </section>
  )
}
function Dishes({ data, open }: { data: Dish[]; open: (i: number) => void }) {
  const rail = useRef<HTMLUListElement>(null)
  const [at, set] = useState(0),
    [grid, all] = useState(false),
    [end, setEnd] = useState(false)
  function update() {
    const el = rail.current
    if (!el) return
    const gap =
      el.children.length > 1
        ? el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left
        : el.clientWidth
    set(Math.round(el.scrollLeft / (gap || 1)))
    setEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 3)
  }
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [grid])
  function advance(step: number) {
    const el = rail.current
    if (!el) return
    const card = el.children[Math.min(Math.max(at + step, 0), data.length - 1)]
    if (card)
      el.scrollBy({
        left: card.getBoundingClientRect().left - el.children[0].getBoundingClientRect().left - el.scrollLeft,
      })
  }
  return (
    <section className="paper plates" id="food">
      <div className="frame" id="portfolio">
        <div className="sectionHead reveal">
          <div>
            <p className="kicker">Selected dishes</p>
            <h2>
              On the pass<b>.</b>
            </h2>
          </div>
          <div className="galleryActions">
            <button className="switch" onClick={() => all(!grid)} aria-pressed={grid} aria-controls="plates">
              {grid ? 'Slideshow' : 'View all'}
              <span className={grid ? 'lineIcon' : 'gridIcon'} />
            </button>
            {!grid && (
              <div className="pair">
                <button onClick={() => advance(-1)} disabled={!at} aria-label="Previous dish">
                  Prev
                </button>
                <button onClick={() => advance(1)} disabled={end} aria-label="Next dish">
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
        <ul
          id="plates"
          ref={rail}
          className={'gallery ' + (grid ? 'grid' : 'rail')}
          onScroll={update}
          onKeyDown={(e) => {
            if (!grid && e.target === e.currentTarget && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault()
              advance(e.key === 'ArrowRight' ? 1 : -1)
            }
          }}
          aria-label="Bobby’s dishes"
          tabIndex={grid ? -1 : 0}
        >
          {data.map((d, i) => (
            <li key={d.file + i}>
              <button className="plate" onClick={() => open(i)} aria-label={'Explore ' + d.title}>
                <span className="print">
                  <Pic file={d.file} alt={d.alt} />
                  <span className="loupe">
                    <span className="plus" />
                  </span>
                </span>
                <span className="dishTitle">{d.title}</span>
                <span className="caption">{d.subtitle}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
const names = [
  'Broadmoor',
  'Ophelia’s',
  'Café Verona',
  'Gooey butter cake',
  'The American Reserve',
  'Independence',
  'Best of KC',
  'Savor',
]
function Storyline() {
  const [index, show] = useState(0)
  const timeline = useRef<HTMLDivElement>(null)
  const item = career[index]
  function change(i: number, move = false) {
    const n = (i + career.length) % career.length
    show(n)
    const tab = timeline.current?.children[n] as HTMLButtonElement
    if (move) tab?.focus({ preventScroll: true })
    if (tab && timeline.current) {
      const rect = tab.getBoundingClientRect(),
        box = timeline.current.getBoundingClientRect()
      if (rect.left < box.left || rect.right > box.right)
        timeline.current.scrollBy({ left: rect.left - box.left - box.width / 2 + rect.width / 2 })
    }
  }
  return (
    <section className="journal night" id="story">
      <div className="frame" id="chef">
        <div className="bio">
          <div className="storyPhoto reveal">
            <Pic
              file="project-01-avatar-02.jpg"
              alt="Bobby plating a row of dishes in his chef coat"
              sizes="(min-width:800px) 43vw,90vw"
            />
            <div className="knifeSeal" aria-hidden="true" />
          </div>
          <div className="intro reveal">
            <p className="kicker">Bobby Stearns</p>
            <h2>
              His story<b>.</b>
            </h2>
            <blockquote>“This is fine dining that doesn’t take itself too seriously.”</blockquote>
            <a
              className="source"
              href="https://www.thepitchkc.com/ophelias-chef-bobby-stearns-is-one-of-the-guys/"
              {...ext}
            >
              Bobby in The Pitch
            </a>
            <p>
              Bobby learned to bake gooey butter cake with his grandmother. Years later, at Ophelia’s on
              Independence Square, he worked peanut butter cookie dough from the soda fountain down the street
              into the recipe.
            </p>
            <p>
              Today he runs the kitchen at Ophelia’s. On Savor nights he brings it into the dining room,
              cooking each course tableside.
            </p>
            <a className="textLink" href="https://opheliasrestaurant.com/upcoming-events/" {...ext}>
              Savor dinners at Ophelia’s
            </a>
          </div>
        </div>
        <div className="history">
          <h3 className="kicker">Across Kansas City</h3>
          <div
            className="years"
            ref={timeline}
            role="tablist"
            aria-label="Career milestones"
            onKeyDown={(e) => {
              if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
                e.preventDefault()
                change(
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? career.length - 1
                      : index + (e.key === 'ArrowLeft' ? -1 : 1),
                  true,
                )
              }
            }}
          >
            {career.map((x, i) => (
              <button
                key={x.year}
                role="tab"
                id={'year-' + i}
                aria-label={x.year + ', ' + names[i]}
                aria-selected={index === i}
                aria-controls="chapter"
                tabIndex={index === i ? 0 : -1}
                onClick={() => change(i)}
              >
                {x.year}
              </button>
            ))}
          </div>
          <article id="chapter" tabIndex={0} role="tabpanel" aria-labelledby={'year-' + index} key={index}>
            <div className="yearPlace">
              <span className="meta">
                {item.year} &nbsp; / &nbsp; {item.venue}
              </span>
              <h4>{item.title}</h4>
            </div>
            <div>
              <p>{item.copy}</p>
              <a className="source" href={item.url} {...ext}>
                Source · {item.outlet}
              </a>
            </div>
            <div className="snapshot">
              <Pic file={careerPhotos[index]} alt={descriptions[index]} sizes="220px" />
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
function SelectMedia({ showFilm }: { showFilm: (i: number) => void }) {
  const portrait = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const vid = portrait.current
    if (
      !vid ||
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    )
      return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void vid.play().catch(() => {})
          io.disconnect()
        }
      },
      { threshold: 0.55 },
    )
    io.observe(vid)
    return () => io.disconnect()
  }, [])
  return (
    <section className="paper featured" id="press">
      <div className="frame">
        <div className="sectionHead reveal">
          <div>
            <p className="kicker">Interviews & recipes</p>
            <h2>
              Off the line<b>.</b>
            </h2>
          </div>
          <a className="textLink" href="/media">
            Full media room
          </a>
        </div>
        <div className="editions">
          <button className="portrait" onClick={() => showFilm(2)}>
            <video
              ref={portrait}
              muted
              playsInline
              preload="none"
              aria-hidden="true"
              poster="/film/portrait.webp"
              src="/film/portrait.mp4"
            />
            <span className="screenText">
              <span className="meta">Polly’s Pop &nbsp; / &nbsp; 01:08</span>
              <strong>Behind Polly-Q</strong>
            </span>
            <span className="play">
              <Play />
            </span>
          </button>
          <div className="selectLinks">
            <p className="deck">From the family recipe box to the morning news.</p>
            <button onClick={() => showFilm(1)}>
              <span>
                <span className="meta">KMBC 9 &nbsp; / &nbsp; 01:28</span>
                <strong>Mother’s Day at Ophelia’s</strong>
              </span>
              <Play />
            </button>
            {recipes.slice(0, 2).map((item) => (
              <a key={item.url} href={item.url} onClick={() => count('press')} {...ext}>
                <span>
                  <span className="meta">{item.source} &nbsp; / &nbsp; Recipe</span>
                  <strong>{item.title}</strong>
                </span>
                <span className="coverIcon" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
function Footer({ inquire }: { inquire?: () => void }) {
  return (
    <footer id="contact" className="night">
      <div className="frame">
        <div className="cta">
          <div>
            <p className="kicker">Press, events & collaborations</p>
            <h2>
              Get in touch<b>.</b>
            </h2>
          </div>
          {inquire ? (
            <button className="circleLink" onClick={inquire}>
              Inquire
              <span className="plus" />
            </button>
          ) : (
            <ContactLink footer />
          )}
        </div>
        <div className="footerLinks">
          <a className="brand" aria-label="Bcooks home" href="/">
            <Wordmark />
          </a>
          <a href={ig} {...ext}>
            @bobbycookskc
          </a>
          <a href="/press/Bobby-Stearns.vcf" download>
            Save contact
          </a>
          <a href="https://opheliasrestaurant.com/" {...ext}>
            Ophelia’s
          </a>
          <a href="#home">Back to top</a>
        </div>
      </div>
    </footer>
  )
}
function Modal({
  close,
  children,
  label,
  kind,
}: {
  close: () => void
  children: ReactNode
  label: string
  kind: string
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = dialog.current!,
      focused = document.activeElement as HTMLElement | null
    el.showModal()
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = original
      focused?.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      className={kind}
      aria-label={label}
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
    >
      <div className="dialogBody">
        <button className="close" aria-label="Close" onClick={close}>
          <span className="plus" />
        </button>
        {children}
      </div>
    </dialog>
  )
}
function PlateView({ data, first, close }: { data: Dish[]; first: number; close: () => void }) {
  const [i, at] = useState(first),
    dish = data[i]
  const start = useRef([0, 0]),
    scroller = useRef<HTMLDivElement>(null)
  function next(step: number) {
    at((v) => (v + step + data.length) % data.length)
    scroller.current?.scrollTo(0, 0)
  }
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') next(-1)
      if (e.key === 'ArrowRight') next(1)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  }, [data.length])
  useEffect(() => {
    count('dish')
  }, [i])
  return (
    <Modal label="Explore the dishes" close={close} kind="dishDialog">
      <div className="plateDetail" ref={scroller}>
        <div
          className="detailPic"
          key={dish.file + i}
          onTouchStart={(e) => {
            start.current = [e.touches[0].clientX, e.touches[0].clientY]
          }}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - start.current[0],
              dy = e.changedTouches[0].clientY - start.current[1]
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) next(dx < 0 ? 1 : -1)
          }}
        >
          <img src={photo(dish.file)} alt={dish.alt} />
        </div>
        <div className="detailWords" aria-live="polite">
          <span className="kicker">{dish.technique}</span>
          <h2>
            {dish.title}
            <b>.</b>
          </h2>
          <p>{dish.story}</p>
          <ul>
            {dish.details.map((d, n) => (
              <li key={n}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="slideNav">
        <button onClick={() => next(-1)} disabled={data.length === 1}>
          Previous
        </button>
        <span>
          {i + 1} / {data.length}
        </span>
        <button onClick={() => next(1)} disabled={data.length === 1}>
          Next dish
        </button>
      </div>
    </Modal>
  )
}
function FilmView({ index, close }: { index: number; close: () => void }) {
  const film = films[index],
    [error, broke] = useState(false)
  const [source] = useState(() =>
    index === 2 &&
    typeof window !== 'undefined' &&
    (matchMedia('(max-width: 540px)').matches ||
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData)
      ? '/film/polly-lite.mp4'
      : film.src,
  )
  return (
    <Modal label={film.title} close={close} kind={'filmDialog ' + (index === 2 ? 'verticalFilm' : '')}>
      {error ? (
        <div className="playerError">
          This video couldn’t play here.{' '}
          <a className="textLink" {...ext} href={film.src}>
            Open the original
          </a>
        </div>
      ) : (
        <video
          key={film.src}
          aria-label={film.title}
          controls
          autoPlay
          playsInline
          poster={film.poster}
          src={source}
          onError={(event) => {
            if (event.target === event.currentTarget && event.currentTarget.error) broke(true)
          }}
        >
          {index === 2 && <track kind="chapters" srcLang="en" src="/film/chapters.vtt" />}
          {index === 2 && <track kind="captions" label="English" srcLang="en" src="/film/en.vtt" default />}
        </video>
      )}
      <div className="credits">
        <strong>{film.title}</strong>
        <span>{film.show}</span>
      </div>
    </Modal>
  )
}
function Inquiry({ preview, close }: { preview: boolean; close: () => void }) {
  const [pending, wait] = useState(false),
    [done, finish] = useState(false),
    [problem, report] = useState('')
  const key = useId()
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    const data = Object.fromEntries(new FormData(e.currentTarget))
    wait(true)
    report('')
    try {
      const res = await fetch('/api/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const answer = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(answer.error || 'Unable to save this inquiry.')
      finish(true)
    } catch (err) {
      report(err instanceof Error ? err.message : 'Please try again.')
    } finally {
      wait(false)
    }
  }
  return (
    <Modal label="Inquiries" kind="ask" close={close}>
      <div className="formContent">
        <p className="kicker">Bobby Stearns</p>
        {done ? (
          <div role="status">
            <h2>{preview ? 'Saved.' : 'Thank you.'}</h2>
            <p>
              {preview
                ? 'Your test is in the private studio inbox. No email went out.'
                : 'Your message is in the studio inbox.'}
            </p>
            <button className="filled" onClick={close}>
              Done
            </button>
          </div>
        ) : (
          <>
            <h2>
              Get in touch<b>.</b>
            </h2>
            <p>
              {preview
                ? 'Private preview. Messages go to your test inbox only.'
                : 'For interviews, collaborations and event inquiries.'}
            </p>
            <form onSubmit={submit}>
              <label>
                Your name
                <input name="name" autoComplete="name" required maxLength={90} />
              </label>
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" required maxLength={254} />
              </label>
              <label className="whole">
                What’s it about?
                <span className="selectWrap">
                  <select name="topic" defaultValue={topics[0]}>
                    {topics.map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </span>
              </label>
              <label className="whole">
                Message
                <textarea
                  name="message"
                  placeholder="Tell us what you have in mind."
                  rows={4}
                  minLength={8}
                  required
                  maxLength={2400}
                />
              </label>
              <input name="website" type="text" tabIndex={-1} hidden autoComplete="off" aria-hidden="true" />
              {problem && (
                <p role="alert" className="whole" id={key}>
                  {problem}
                </p>
              )}
              <div className="whole submitRow">
                <button disabled={pending} className="filled">
                  {pending ? 'Saving…' : preview ? 'Save test inquiry' : 'Send inquiry'}
                </button>
                <a className="textLink" href={ig} {...ext}>
                  Instagram
                </a>
              </div>
            </form>
          </>
        )}
      </div>
    </Modal>
  )
}
type Overlay = { type: 'film' | 'dish' | 'inquiry'; index: number }
export default function Portfolio({
  content,
  media = false,
  connected,
  preview,
}: {
  content: Collection
  media?: boolean
  connected: boolean
  preview: boolean
}) {
  const [overlay, set] = useState<Overlay | null>(null)
  const inquire = connected ? () => set({ type: 'inquiry', index: 0 }) : undefined
  const showFilm = (index: number) => {
    set({ type: 'film', index })
    count('film')
  }
  const close = () => set(null)
  useEffect(() => {
    count('view')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return
    const host = window as Window & {
      gsap?: {
        fromTo: (
          t: Element | NodeListOf<Element>,
          a: Record<string, unknown>,
          b: Record<string, unknown>,
        ) => unknown
      }
    }
    const animate = () => {
      const gsap = host.gsap
      if (!gsap || reduce.matches) return
      const paths = document.querySelectorAll('.mast .brand path[stroke]')
      gsap.fromTo(
        paths,
        { strokeDasharray: 700, strokeDashoffset: 700 },
        {
          strokeDashoffset: 0,
          duration: 1.6,
          ease: 'power2.out',
          stagger: 0.18,
          clearProps: 'strokeDasharray,strokeDashoffset',
        },
      )
      const heads = document.querySelectorAll('.identity h1 span>span')
      if (heads.length && scrollY < 80)
        gsap.fromTo(
          heads,
          { yPercent: 12, autoAlpha: 0.76 },
          { yPercent: 0, autoAlpha: 1, stagger: 0.09, duration: 0.96, ease: 'power4.out', clearProps: 'all' },
        )
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            io.unobserve(entry.target)
            if (!reduce.matches)
              host.gsap?.fromTo(
                entry.target,
                { y: 32, opacity: 0.35 },
                { y: 0, opacity: 1, duration: 1.05, ease: 'power3.out', clearProps: 'all' },
              )
          }
      },
      { rootMargin: '0px 0px 6% 0px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    let script = document.querySelector<HTMLScriptElement>('script[src="/gsap.min.js"]')
    if (host.gsap) animate()
    else {
      if (!script) {
        script = document.createElement('script')
        script.src = '/gsap.min.js'
        document.head.appendChild(script)
      }
      script.addEventListener('load', animate)
    }
    return () => {
      io.disconnect()
      script?.removeEventListener('load', animate)
    }
  }, [])
  return (
    <div data-counts={connected ? 'enabled' : undefined} className={'folio' + (media ? ' media' : '')}>
      <Header media={media} inquire={inquire} />
      <main id="main">
        {media ? (
          <Archive content={content} showFilm={showFilm} />
        ) : (
          <>
            <Hero play={() => showFilm(0)} busy={!!overlay} />
            <Dishes data={content.dishes} open={(i) => set({ type: 'dish', index: i })} />
            <Storyline />
            <SelectMedia showFilm={showFilm} />
          </>
        )}
      </main>
      <Footer inquire={inquire} />
      {overlay?.type === 'dish' && <PlateView data={content.dishes} first={overlay.index} close={close} />}
      {overlay?.type === 'film' && <FilmView index={overlay.index} close={close} />}
      {connected && overlay?.type === 'inquiry' && <Inquiry preview={preview} close={close} />}
    </div>
  )
}
