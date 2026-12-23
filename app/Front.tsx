'use client'

import { useRef, useState } from 'react'
import { Play } from './Play'
import { photo, type Dish } from '@/lib/model'

export function Spark({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 40 40" fill="currentColor">
      <path d="M17 0h6l-1 15 10-11 4 4-11 10 15-1v6l-15-1 11 10-4 4-10-11 1 15h-6l1-15L8 36l-4-4 11-10-15 1v-6l15 1L4 8l4-4 10 11z" />
    </svg>
  )
}

const portraits = [
  {
    src: '/film/portrait-loop.webp',
    width: 640,
    height: 800,
    alt: 'Bobby Stearns smiling across the counter in his black chef coat',
    label: 'Ophelia’s kitchen',
  },
  {
    src: '/images/project-01-avatar-03-960.webp',
    width: 960,
    height: 960,
    alt: 'Bobby in a white chef coat smiling as he serves guests outside',
    label: 'Out in KC',
  },
  {
    src: '/images/project-01-avatar-02-960.webp',
    width: 960,
    height: 960,
    alt: 'Bobby finishing a line of plates before service',
    label: 'On the pass',
  },
]

function Portrait({ dish, open }: { dish: Dish; open: () => void }) {
  const [current, setCurrent] = useState(0)
  const photoNow = portraits[current]
  const origin = useRef<number[] | null>(null)
  const step = (change: number) => setCurrent((n) => (n + change + portraits.length) % portraits.length)
  return (
    <div className="coverArt" role="group" aria-label="Photographs of Bobby">
      <svg aria-hidden="true" className="paint" fill="var(--ember)" viewBox="0 0 640 640">
        <path d="M318 15C489 6 624 139 627 309C634 482 505 623 334 626C156 636 14 506 13 327C10 157 148 15 318 15Z" />
        <path d="M13 294C13 193 79 85 183 43C100 79 31 171 13 294M372 627C543 607 649 444 630 281C658 442 543 617 372 627M237 624C120 608 -16 459 12 287C-9 461 130 606 237 624" />
      </svg>
      <figure
        className="portraitPrint"
        onKeyDown={(ev) => {
          if (ev.altKey || ev.ctrlKey || ev.metaKey) return
          if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
            ev.preventDefault()
            step(ev.key === 'ArrowRight' ? 1 : -1)
          }
        }}
      >
        <div
          className="photoWindow"
          onTouchStart={(e) => {
            origin.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
          }}
          onTouchCancel={() => {
            origin.current = null
          }}
          onTouchEnd={(e) => {
            if (!origin.current) return
            const [x, y] = origin.current
            origin.current = null
            const dx = e.changedTouches[0].clientX - x,
              dy = e.changedTouches[0].clientY - y
            if (Math.abs(dx) > 42 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx < 0 ? 1 : -1)
          }}
        >
          <img
            draggable={false}
            src={photoNow.src}
            alt={photoNow.alt}
            width={photoNow.width}
            height={photoNow.height}
            fetchPriority="high"
          />
        </div>
        <figcaption>
          <span className="printCaption" aria-live="polite" aria-atomic="true">
            <span className="folioNumber">0{current + 1} / 03</span>
            <span>{photoNow.label}</span>
          </span>
          <span className="photoTurns">
            {[-1, 1].map((dir) => (
              <button
                type="button"
                key={dir}
                aria-label={dir < 0 ? 'Previous portrait' : 'Next portrait'}
                onClick={() => step(dir)}
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.58"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={dir < 0 ? 'M21 12H3m7-7-7 7 7 7' : 'M3 12h18m-7-7 7 7-7 7'} />
                </svg>
              </button>
            ))}
          </span>
        </figcaption>
        <span className="tape" aria-hidden="true" />
      </figure>
      <button className="polaroid" type="button" onClick={open} aria-label={'See the plate · ' + dish.title}>
        <span className="polaroidArt">
          <img
            src={dish.file.startsWith('/') ? photo(dish.file) : photo(dish.file).replace('.jpg', '-480.webp')}
            alt=""
          />
        </span>
        <span className="penTitle" aria-hidden="true">
          {dish.title.length < 20 ? dish.title : 'On the pass'}
        </span>
      </button>
    </div>
  )
}

export function Cover({ play, dish, open }: { play: () => void; dish: Dish; open: () => void }) {
  return (
    <section className="cover" id="home" aria-label="Bobby Stearns">
      <div className="coverText">
        <p className="job">
          <span>Executive chef</span> <Spark /> Kansas City, MO
        </p>
        <h1>
          <span className="headlineOne">
            Bobby
            <svg aria-hidden="true" viewBox="0 0 132 114" className="rays" fill="var(--ember)">
              <path d="M11 74C11 57 25 3 31 2C37 -1 46 9 46 14C35 35 26 54 14 75ZM38 84Q82 31 99 22C110 18 116 32 114 35Q109 43 42 88ZM60 106Q112 82 123 85C130 86 134 98 124 100L61 111Z" />
            </svg>
          </span>{' '}
          <span className="headlineTwo">
            Stearns<b>.</b>
          </span>
        </h1>
        <div className="coverActions">
          <button
            className="rollFilm"
            aria-label="Watch Bobby cook on Great Day KC, 3 minutes 58 seconds"
            onClick={play}
          >
            <span className="redPlay">
              <Play />
            </span>
            <span>
              Watch Bobby<span className="cookVerb"> cook</span>
              <small>
                Great Day KC<span className="duration"> &nbsp; / &nbsp; 03:58</span>
              </small>
            </span>
          </button>
        </div>
      </div>
      <Portrait dish={dish} open={open} />
    </section>
  )
}
const outlets = [
  ['The Pitch', 'The Pitch'],
  ['KMBC 9', 'KMBC'],
  ['IN Kansas City', 'IN Kansas City'],
  ['FOX4', 'FOX4'],
  ['KSHB 41', 'KSHB'],
]
export function Mastheads() {
  return (
    <aside className="mastheads" aria-label="Selected press">
      <div className="frame">
        <span className="seen">As seen in</span>
        {outlets.map(([name, q], i) => (
          <a
            key={q}
            className={'outlet o' + i}
            href={'/media?q=' + encodeURIComponent(q) + '#archive'}
            aria-label={'See coverage in ' + name}
          >
            {i === 2 ? (
              <>
                <strong>IN</strong>
                <span>Kansas City</span>
              </>
            ) : i === 1 ? (
              <>
                <span>KMBC</span>
                <strong>9</strong>
              </>
            ) : i === 4 ? (
              <>
                <strong>41</strong>
                <span>KSHB</span>
              </>
            ) : i === 3 ? (
              <>
                <span>FOX</span>
                <strong>4</strong>
              </>
            ) : (
              <>
                <small>THE</small>
                <span>Pitch</span>
              </>
            )}
          </a>
        ))}
      </div>
    </aside>
  )
}
