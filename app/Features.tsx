'use client'

import { useState, useEffect, useRef } from 'react'
import { DinerPrint } from './Burger'
import { Play } from './Play'
import { Spark } from './Front'

export function Special() {
  return (
    <aside id="cookout" className="special" aria-label="From the kitchen notes">
      <div className="frame specialSplit">
        <a href="/notes#burger" className="orderSlip" aria-label="Explore Bobby’s seven-layer burger">
          <div className="slip" aria-hidden="true">
            <div className="slipHead">
              Bcooks <span>Guest check</span> <span>07/02/14</span>
            </div>
            <div className="slipBody">
              <DinerPrint />
            </div>
            <div className="slipFoot">
              1 &nbsp; × &nbsp; Burger<span>Add a brat!</span>
            </div>
          </div>
        </a>
        <div className="specialWords reveal">
          <a href="/notes" className="kicker">
            Kitchen notes &nbsp; / &nbsp; The cookout
          </a>
          <h2>
            A brat on
            <br />a burger<b>?</b>
          </h2>
          <p>
            Two grocery stores, one burger. Bobby took <i>The Pitch</i> shopping for chuck, Muenster and a
            bratwurst to split down the middle.
          </p>
          <a href="/notes#burger" className="bite">
            Take it apart <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </aside>
  )
}
const cuts = [
  { s: 13.03, name: 'Pineapple', meat: 'chicken' },
  { s: 36.79, name: 'Peach', meat: 'pork' },
  { s: 51.19, name: 'Root beer', meat: 'ribs' },
]
export function Pairings({ play, blocked }: { play: (i: number, s?: number) => void; blocked: boolean }) {
  const [userRun, request] = useState<boolean | null>(null),
    [kiss, show] = useState(false)
  const [playing, running] = useState(false)
  const loop = useRef<HTMLVideoElement>(null)
  const quip = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const video = loop.current
    if (!video) return
    let visible = false
    const reduced = matchMedia('(prefers-reduced-motion:reduce)')
    const save = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    const update = () => {
      if (!document.hidden && visible && !blocked && !kiss && (userRun ?? (!reduced.matches && !save))) {
        void video.play().catch(() => {})
      } else video.pause()
    }
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && e.intersectionRatio >= 0.15
        update()
      },
      { threshold: [0, 0.15] },
    )
    io.observe(video)
    reduced.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      video.pause()
      reduced.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [blocked, userRun, kiss])
  const reaction = () => {
    const video = quip.current
    if (!video) return
    show(true)
    video.currentTime = 0
    void video.play().catch(() => show(false))
  }
  return (
    <section id="press" className="sauce">
      <div className="frame sauceGrid">
        <div className="sauceInfo reveal">
          <p className="kicker">On film &nbsp; / &nbsp; Ophelia’s kitchen</p>
          <h2>
            Talk sauce
            <br />
            with Bobby<b>.</b>
          </h2>
          <p>
            Three barbecue sauces he helped make with Polly’s Pop. Pick a pairing and let Bobby explain the
            rest.
          </p>
          <div className="chapters">
            {cuts.map(({ name, meat, s }) => (
              <button
                type="button"
                key={name}
                onClick={() => play(2, s)}
                aria-label={'Play ' + name + ' with ' + meat + ' at ' + Math.round(s) + ' seconds'}
              >
                <Play />
                <span>
                  {name} <i>+</i> {meat}
                </span>
                <small>0:{Math.round(s)}</small>
              </button>
            ))}
          </div>
          <a className="textLink" href="/media">
            More films & interviews ↗
          </a>
        </div>
        <div className="spool">
          <div className="footage">
            <video
              ref={loop}
              aria-hidden="true"
              muted
              playsInline
              loop
              preload="none"
              onPlay={() => running(true)}
              onPause={() => running(false)}
              poster="/film/portrait-loop.webp"
            >
              <source media="(max-width:540px)" src="/film/portrait-loop-lite.mp4" type="video/mp4" />
              <source src="/film/portrait-loop.mp4" type="video/mp4" />
            </video>
            <video
              ref={quip}
              className={'reaction' + (kiss ? ' show' : '')}
              aria-hidden="true"
              muted
              playsInline
              preload="none"
              onEnded={() => show(false)}
              onError={() => show(false)}
              src="/film/kiss.mp4"
              poster="/film/kiss.webp"
            />
            <button
              type="button"
              className="loopControl"
              aria-label={playing ? 'Pause silent preview' : 'Play silent preview'}
              onClick={() => request(!playing)}
            >
              {playing ? <span aria-hidden="true">Ⅱ</span> : <Play />}
            </button>
            <button type="button" className="playFull" onClick={() => play(2)}>
              <span>
                <Play />
              </span>{' '}
              Full film &nbsp; / &nbsp; 1:08
            </button>
          </div>
          <button type="button" className="kiss" aria-label="Play Bobby’s chef’s kiss" onClick={reaction}>
            <Spark /> Chef’s
            <br /> kiss!
          </button>
        </div>
      </div>
    </section>
  )
}
