'use client'

import { count } from '@/lib/model'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

const ink = '#211f18',
  cream = '#fffbef',
  ochre = '#f3b72d',
  green = '#a6b050',
  red = '#e85a31'
type Tints = { hatch: string; fine: string; dots: string }
const pitch = 'https://www.thepitchkc.com/'
const live = 'https://www.kshb.com/entertainment/kcl/food-kcl/'
const answers = pitch + 'four-inane-questions-with-executive-chef-bobby-stearns/'

const notes = [
  {
    id: 'mustard',
    name: 'Mustard',
    caption: 'Even on bagels.',
    heading: 'One condiment for life?',
    first:
      '“Mustard for the win,” Bobby told The Pitch. He coats pork in Dijon the night before he cooks it and puts whole grain mustard on bagels. For plain yellow, it’s Plochman’s.',
    last: 'In his bison meatloaf burger, the yellow mustard goes right into the meat with a spoonful of sambal.',
    sources: [
      ['The interview', answers],
      ['Bison burger recipe', live + 'ophelias-dishes-up-a-bison-meatloaf-burger'],
    ],
  },
  {
    id: 'tomatoes',
    name: 'Green tomatoes',
    caption: 'Before they turn red.',
    heading: 'Little BLTs, big opinions',
    first:
      'In May 2016, Bobby spent a day frying green tomatoes for tiny BLTs at Ophelia’s. He was ready for summer heirlooms, too. As for a bad tomato in winter, he told The Pitch he’d take it off the menu.',
    last: 'On another plate at Ophelia’s, fried green tomatoes meet red pepper pimento cheese and lump crab marinated in citrus and chili.',
    sources: [
      ['The Pitch, 2016', pitch + 'taste-of-kansas-citys-golden-fork-chefs-reveal-a-few-secrets/'],
      ['Ophelia’s menu', 'https://opheliasrestaurant.com/menu/'],
    ],
  },
  {
    id: 'ribs',
    name: 'Ribs',
    caption: 'Save the root beer.',
    heading: 'From the Square to the bridge',
    first:
      'One of Bobby’s early hits at Ophelia’s was a plate of short ribs braised in plum wine, with sweet potato hash and a bacon glaze.',
    last: 'In 2017 he joined four other chefs at the 12th Street Bridge to smoke ribs for the Child Protection Center. In his kitchen demo, he makes the case for brushing a smoky rack with the root beer sauce he helped develop with Polly’s Pop.',
    sources: [
      ['The Pitch, 2013', pitch + 'ophelias-chef-bobby-stearns-is-one-of-the-guys/'],
      ['Cook for Courage', 'https://vimeo.com/221317014'],
    ],
  },
  {
    id: 'cake',
    name: 'Butter cake',
    caption: 'By heart.',
    heading: 'What Grandma taught him',
    first:
      'When The Pitch asked what he could bake from memory, Bobby could have gone with just about any pie. He picked the gooey butter cake he made as a kid with his grandmother.',
    last: 'At Ophelia’s he made a peanut butter version. For Restaurant Week in 2018, the peanut butter was in the ice cream, melting over butter cake and warm bananas in dark rum.',
    sources: [
      ['The interview', answers],
      ['Bananas Foster recipe', live + 'recipe-ophelias-bananas-foster-rum-butter-cake'],
    ],
  },
] as const

// All four sketches share two grades of pen hatching and a stipple screen.
function Mustard({ hatch, fine, dots }: Tints) {
  const bottle =
    'M86 69Q86 64 93 60L103 55 103 50H141V55L154 62Q159 65 159 74L154 105Q154 116 161 131L163 189Q163 199 123 200Q81 199 81 190L82 134Q93 113 90 103Z'
  const jar =
    'M215 125L212 109Q217 101 256 102Q290 102 295 109L292 124Q303 127 303 141L301 182Q299 194 258 195Q211 194 207 182L205 139Q205 129 215 125Z'
  return (
    <>
      <path
        d="M45 198Q168 187 349 195L297 202 323 203Q214 208 183 204L139 207 160 204 88 205Z"
        stroke="none"
        fill={ink}
      />
      <ellipse cx="179" cy="202" rx="140" ry="5.3" fill={hatch} stroke="none" />
      <g transform="rotate(-7 122 110)">
        <path d={bottle} fill={ochre} />
        <path
          d="M103 55L92 72 97 107 92 137 92 186 101 191 104 156 108 109 104 75 116 54"
          fill={cream}
          stroke="none"
          opacity=".79"
        />
        <path
          d="M137 56L150 65 143 103 152 128 153 188 92 196Q165 205 162 187L161 132 153 108 158 68Z"
          fill={hatch}
          strokeWidth="1"
        />
        <path
          d="M86 76Q127 85 159 74M90 103Q125 111 154 103M84 127Q128 136 160 126M82 185Q124 195 162 184"
          fill="none"
        />
        <path d="M103 54L103 38L112 36L119 8Q122 6 126 8L132 36L141 38 141 54Q123 59 103 54Z" fill={red} />
        <path d="M103 38Q127 43 141 38M112 36L132 36M119 11H126M126 14L129 33" fill="none" />
        {Array.from({ length: 11 }, (_, j) => (
          <path key={j} d={'M' + (108 + j * 3) + ' 42v11'} strokeWidth={j > 7 ? 2.3 : 1} />
        ))}
        <path d="M84 136Q122 144 161 135L162 176Q120 184 83 176Z" fill={cream} />
        <path d="M87 142Q124 148 158 141M86 171Q124 178 159 171" strokeWidth="1.2" fill="none" />
        <text
          x="122"
          y="166"
          fill={ink}
          stroke="none"
          textAnchor="middle"
          fontFamily="Display, Impact, sans-serif"
          fontSize="20"
          textLength="67"
          lengthAdjust="spacingAndGlyphs"
        >
          MUSTARD
        </text>
        <path d="M115 88L119 92 129 88 125 95 130 99 121 98 115 102 116 96 110 92 116 93Z" fill={ink} />
      </g>
      <path d={jar} fill={cream} />
      <path
        d="M212 133Q226 141 261 136T297 135V179Q296 188 258 190Q215 190 213 181Z"
        fill={ochre}
        strokeWidth="1"
      />
      <path
        d="M212 133Q226 141 261 136T297 135V179Q296 188 258 190Q215 190 213 181Z"
        fill={dots}
        stroke="none"
      />
      <path
        d="M207 131Q230 142 300 132M211 181Q258 199 299 180M213 119C218 126 286 126 293 117M215 124Q248 133 293 123"
        fill="none"
        strokeWidth="1.6"
      />
      <path
        d="M278 126L290 124Q302 128 302 141V182Q298 194 252 195L285 179 285 137Z"
        stroke="none"
        fill={hatch}
      />
      <ellipse cx="254" cy="109" rx="41" ry="6" fill={cream} />
      <ellipse cx="254" cy="110" rx="34" ry="4.5" fill={ochre} />
      <ellipse cx="254" cy="110" rx="34" ry="4.5" fill={fine} stroke="none" />
      <path d="M249 111Q286 83 303 64C321 40 334 59 320 66Q292 79 259 112" fill={cream} />
      <path d="M255 111L305 71Q328 60 323 55" strokeWidth="1.3" fill="none" />
      <path d="M220 141L221 168M221 173L221 177" stroke={cream} strokeWidth="4.3" />
      {[
        [178, 185],
        [186, 178],
        [196, 190],
        [187, 193],
        [347, 199],
        [334, 193],
        [195, 177],
        [201, 184],
      ].map(([cx, cy], j) => (
        <circle key={j} cx={cx} cy={cy} r="3.25" fill={j % 2 ? cream : ochre} strokeWidth="1.4" />
      ))}
    </>
  )
}

function Tomatoes({ hatch, fine, dots }: Tints) {
  const fruit =
    'M138 51C120 31 89 48 81 62C42 52 15 117 52 165C71 191 136 200 181 178C230 150 236 92 197 67Q180 36 138 51Z'
  return (
    <>
      <path
        d="M36 181L170 179 360 198Q335 205 204 204L228 201 132 197 150 194 79 192Z"
        fill={ink}
        stroke="none"
      />
      <path d={fruit} fill={green} />
      <path
        d="M42 101Q49 75 76 67Q63 75 57 103M91 61Q109 38 123 55Q108 50 91 61"
        fill={cream}
        stroke="none"
      />
      <path
        d="M36 124Q56 182 114 172Q198 161 190 60C229 83 239 145 181 178Q141 200 81 185Q41 174 36 124Z"
        fill={hatch}
        stroke="none"
      />
      <path
        d="M87 68C64 97 58 145 89 174M72 77Q54 98 57 131M145 67C175 81 164 147 144 167M169 85Q179 105 162 142M47 140L56 155M92 160L104 171"
        fill="none"
        strokeWidth="1.6"
      />
      <path
        d="M121 57Q111 24 135 9L147 11Q123 30 130 56Q161 28 181 37Q155 44 146 58Q181 52 196 79Q155 62 146 66Q169 83 163 101Q150 77 127 65Q104 75 89 98Q88 81 106 66Q79 71 57 58Q89 65 111 58Q86 42 99 28Q101 45 121 57Z"
        fill="#667539"
      />
      <path
        d="M123 46Q123 26 140 13M119 61Q97 63 78 61M136 61Q150 49 157 46M135 65Q157 80 161 92"
        strokeWidth="1.2"
        fill="none"
      />
      <g transform="rotate(15 252 133)">
        <path
          d="M158 140C161 87 196 61 250 61C306 61 341 96 342 124L342 137C338 194 265 222 205 193Q164 179 158 140Z"
          fill={green}
        />
        <path d="M158 141Q230 223 341 124Q341 183 279 199Q195 218 158 141Z" fill={hatch} stroke="none" />
        <ellipse cx="250" cy="124" rx="92" ry="65" fill={cream} />
        <ellipse cx="250" cy="124" rx="85" ry="59" fill="#c8cf70" strokeWidth="1.15" />
        <ellipse cx="250" cy="124" rx="81" ry="56" fill={dots} stroke="none" opacity=".36" />
        <g transform="translate(250 124) scale(1 .70)">
          {[0, 90, 180, 270].map((a) => (
            <g key={a} transform={'rotate(' + a + ')'}>
              <path
                d="M-35 -65 Q-10 -83 36 -63 C46 -51 30 -25 8 -30 C-13 -19 -53 -35 -35 -65Z"
                strokeWidth="2"
                fill={green}
              />
              <path d="M-31 -61Q2 -77 30 -58L18 -47 -24 -51Z" fill={fine} stroke="none" />
              {[-26, -10, 8, 25].map((turn) => (
                <path
                  key={turn}
                  d="M-4 -57Q-6 -65 2 -63Q10 -60 1 -46Q-3 -50 -4 -57Z"
                  fill={cream}
                  transform={'rotate(' + turn + ')'}
                  strokeWidth="1.4"
                />
              ))}
            </g>
          ))}
          <path
            d="M-20 1Q-31 -22 -8 -17Q9 -29 19 -10Q31 1 12 14Q-13 28 -20 1Z"
            fill={cream}
            strokeWidth="1.5"
          />
        </g>
      </g>
    </>
  )
}

function Plate({ hatch }: Pick<Tints, 'hatch'>) {
  return (
    <>
      <path
        fill={ink}
        stroke="none"
        d="M28 175Q101 154 347 171L352 181 316 182 344 186Q258 208 82 190L122 186Z"
      />
      <path d="M31 128V143C62 219 333 209 357 139V127Z" fill={cream} />
      <path d="M31 128V143C62 219 333 209 357 139V127Z" fill={hatch} stroke="none" />
      <ellipse cx="194" cy="128" rx="163" ry="57" fill={cream} />
      <ellipse cx="194" cy="128" rx="154" ry="50" strokeWidth="2" fill="none" />
      <ellipse cx="194" cy="128" rx="130" ry="36" strokeWidth="1.4" fill={hatch} />
    </>
  )
}

function Ribs({ hatch, fine, dots }: Tints) {
  return (
    <>
      <Plate hatch={hatch} />
      <g transform="translate(52 75) rotate(-9 135 45)">
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={'translate(' + 37 * i + ' ' + (i % 2 ? 2 : 0) + ')'}>
            <path d="M37 59L3 69Q-6 73 -1 81L4 84Q6 91 14 88L49 70Z" fill={cream} />
            <path d="M34 64L8 75M10 81Q9 75 4 73M14 80L38 70" fill="none" strokeWidth="1.5" />
            <path d="M85 2L103 -12Q109 -20 115 -11Q127 -10 117 -1L89 15Z" fill={cream} />
            <path d="M93 3L110 -9M111 -5L119 -7" fill="none" strokeWidth="1.4" />
          </g>
        ))}
        <path
          d="M20 56L94 6 297 7Q290 20 273 34L228 77L210 78 193 76 172 80 157 75 135 77 120 74 105 77 91 74 75 78 51 73 36 76 20 72Z"
          fill="#8d3923"
        />
        <path
          d="M20 56L94 6 297 7Q290 20 273 34L228 77L210 78 193 76 172 80 157 75 135 77 120 74 105 77 91 74 75 78 51 73 36 76 20 72Z"
          fill={hatch}
        />
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i} transform={'translate(' + 36 * i + ' ' + (i % 2 ? 2 : 0) + ')'}>
            <path d="M20 56Q19 49 32 42L75 3Q86 -7 103 1L111 7 86 39 58 58Q45 69 23 60Z" fill={red} />
            <path d="M21 58Q57 52 101 8L111 7 86 39 58 58Q45 69 23 60Z" fill={fine} stroke="none" />
            <path d="M34 38L102 2L108 7 86 39 58 58Q45 69 23 60Z" fill={dots} stroke="none" />
            <path d="M34 44L46 35M52 30L62 20M72 12Q82 3 89 4" stroke={cream} strokeWidth="3.6" fill="none" />
            <path d="M33 61L28 75M54 59L50 72M73 46L71 57M78 39L75 43" strokeWidth="1.6" fill="none" />
            {Array.from({ length: 3 }, (_, j) => (
              <path
                fill={ink}
                stroke="none"
                key={j}
                transform={'translate(' + -16 * j + ' ' + j * 15 + ')'}
                d="M76 12Q81 15 98 17L91 20 76 16Z"
              />
            ))}
            <path d="M27 62Q40 68 46 63M35 70L44 69" fill="none" stroke="#ec9758" strokeWidth="2" />
          </g>
        ))}
      </g>
      <g transform="translate(61 102) rotate(32)">
        <path d="M0 -3V-39H59V-3Q30 13 0 -3Z" fill={ochre} />
        <path d="M0 -3V-34H59V-3Q30 13 0 -3Z" fill={fine} stroke="none" />
        <path
          d="M1 -32Q13 -20 21 -30Q26 -38 34 -26Q47 -16 59 -31V-4Q58 -1 55 -6Q54 -10 51 2Q47 17 42 2Q40 -4 37 7V14Q31 22 29 4Q25 -6 21 4Q18 9 12 -2Q10 -11 6 9Q-1 23 1 -6Z"
          fill={red}
        />
        <path d="M0 -40L0 -50 18 -56 22 -99Q30 -109 38 -99L42 -55 58 -51V-38Z" fill={cream} />
        <path d="M32 -102L38 -99L42 -55 58 -51V-38H29Q43 -54 32 -102Z" fill={hatch} stroke="none" />
        <circle cx="30" cy="-94" r="3" />
        <path d="M-2 -43H61V-25H-2Z" fill={cream} />
        <path d="M38 -42H60V-25H40Z" fill={fine} stroke="none" />
        <circle cx="10" cy="-34" r="2.5" />
        <circle cx="52" cy="-34" r="2.5" />
        <path
          d="M4 -22V-7M10 -16V-9M17 -24V-13M23 -23L24 -4M31 -19L33 6M37 -16V-2M44 -22V-4M53 -22V-9"
          strokeWidth="1.4"
          fill="none"
        />
      </g>
      <path d="M63 122Q58 109 57 124Q59 130 63 122ZM93 138Q88 120 86 137Q91 143 93 138Z" fill={red} />
    </>
  )
}
function Cake({ hatch, fine, dots }: Tints) {
  return (
    <>
      <Plate hatch={hatch} />
      <path d="M79 119L175 101 275 118 251 151 202 166 95 144Z" fill={ink} />
      <path d="M74 69L200 95 290 56V110L283 117 284 121 201 156 169 150 163 153 74 133Z" fill={ochre} />
      <path d="M74 69L200 95 290 56V110L283 117 284 121 201 156 169 150 163 153 74 133Z" fill={dots} />
      <path d="M200 94L290 56V110L283 117 284 121 201 156Z" fill={hatch} strokeWidth="1.6" />
      <path
        d="M75 118Q94 115 114 128L148 130 173 140 183 136 201 141 224 128 233 131 245 122 289 102 285 117 279 123 199 157 174 152 156 150 134 146 115 147 97 138 83 139 75 133Z"
        fill="#ce7229"
      />
      <path
        d="M76 124L107 131M119 137L136 138M145 140L173 145M183 146L199 151L224 140M234 136L278 117"
        fill="none"
        strokeWidth="1.55"
      />
      <path
        d="M74 73Q72 57 92 57L161 31Q167 24 181 29L199 28 258 41 286 49 291 59 243 83Q222 86 214 95Q204 100 189 95L122 83 112 84 88 77Z"
        fill="#ffdb78"
      />
      <path d="M88 68L162 35 233 46 269 55 204 87Z" fill={cream} strokeWidth="1.3" />
      <path
        d="M78 73Q92 65 101 75Q109 76 110 91C113 109 121 104 122 92Q124 78 137 84L161 88Q170 88 172 101T183 106Q183 95 191 98Q200 99 200 109V125Q205 134 208 120V103Q210 93 220 98Q226 103 228 89L264 72 270 94Q279 101 277 80Q275 66 291 69L291 59Q274 50 258 64L206 87Q205 91 179 85L101 65Q90 61 78 73Z"
        fill={ochre}
        strokeWidth="1.6"
      />
      <path
        d="M140 74Q120 70 135 55Q147 32 166 27Q172 24 189 28Q210 36 214 53Q220 69 209 70Q193 80 186 74Q183 85 171 77L163 74Q151 85 140 74Z"
        fill={cream}
      />
      <path d="M133 58Q167 82 198 34Q216 43 214 65Q209 75 194 71L175 78L146 74Z" fill={fine} stroke="none" />
      <path
        d="M147 49Q155 35 170 35M177 38L183 39M148 60L157 60M195 62L203 57M88 103L96 99M162 114L172 118M120 108L129 112"
        strokeWidth="1.7"
        fill="none"
      />
      <path
        d="M100 58Q130 41 147 22Q154 25 142 36Q116 65 100 58ZM214 68Q244 46 269 50L254 61 225 74Z"
        fill={ochre}
      />
      <g transform="translate(254 154) rotate(-36)">
        <path d="M0 0L44 -9Q55 -10 68 -6L153 -11Q173 -8 153 0L68 -2Q61 7 49 6Z" fill={cream} />
        <path d="M1 0L46 -2M6 2L47 1M8 -2L47 -5M69 -4L154 -7" fill="none" strokeWidth="1.4" />
        <path d="M51 0Q56 -8 65 -4L153 -11Q173 -8 153 0L68 -2Q58 7 51 0Z" fill={fine} stroke="none" />
      </g>
      <path
        d="M84 143L92 148 81 147ZM139 155L144 150 152 154 143 160ZM223 150L230 143 239 148 224 154Z"
        fill={ochre}
        strokeWidth="1.5"
      />
    </>
  )
}

function Drawing({ active }: { active: number }) {
  const uid = 'nb' + useId().replace(/[^A-Za-z0-9]/g, '')
  const Art = [Mustard, Tomatoes, Ribs, Cake][active]
  return (
    <svg aria-hidden="true" viewBox="0 0 390 222" className="nb-art" fill={ink}>
      <defs>
        {['hatch', 'fine'].map((type, i) => (
          <pattern
            key={type}
            id={uid + type}
            width={i ? 3.2 : 5}
            height="5"
            patternUnits="userSpaceOnUse"
            patternTransform={i ? 'rotate(32)' : 'rotate(-34)'}
          >
            <path d="M.9 -1V6" stroke={ink} strokeWidth={i ? 0.95 : 1.6} />
          </pattern>
        ))}
        <pattern id={uid + 'dots'} width="9" height="8" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="2" r="1.1" />
          <circle cx="6.3" cy="5.8" r=".95" />
        </pattern>
      </defs>
      <g stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <Art hatch={'url(#' + uid + 'hatch)'} fine={'url(#' + uid + 'fine)'} dots={'url(#' + uid + 'dots)'} />
      </g>
    </svg>
  )
}

export default function Notes({ play }: { play: (index: number, start?: number) => void }) {
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const uid = useId()
  const note = notes[active]
  const [vertical, setVertical] = useState(true)
  useEffect(() => {
    const layout = window.matchMedia('(min-width: 851px)')
    function changed() {
      setVertical(layout.matches)
    }
    function followHash() {
      const index = notes.findIndex((item) => '#' + item.id === window.location.hash)
      if (index >= 0) setActive(index)
    }
    changed()
    followHash()
    layout.addEventListener('change', changed)
    window.addEventListener('hashchange', followHash)
    return () => {
      layout.removeEventListener('change', changed)
      window.removeEventListener('hashchange', followHash)
    }
  }, [])
  function select(index: number, focus = false) {
    const next = (index + notes.length) % notes.length
    setActive(next)
    if (focus) tabs.current[next]?.focus()
    // Keep a direct URL to the open note without moving the viewport.
    window.history.replaceState(window.history.state, '', '#' + notes[next].id)
  }
  function switchTab(event: KeyboardEvent<HTMLDivElement>) {
    const key = event.key
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return
    if (event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const step = key === 'ArrowDown' || key === 'ArrowRight' ? 1 : -1
    select(key === 'Home' ? 0 : key === 'End' ? notes.length - 1 : active + step, true)
  }
  return (
    <section className="nb" aria-labelledby={uid + '-title'}>
      <div className="frame nb-layout">
        <div className="nb-index">
          <h1 id={uid + '-title'}>
            Kitchen{' '}
            <span>
              Notes<b>.</b>
            </span>
          </h1>
          <div
            className="nb-tabs"
            role="tablist"
            aria-label="Bobby’s ingredients"
            aria-orientation={vertical ? 'vertical' : 'horizontal'}
            onKeyDown={switchTab}
          >
            {notes.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                ref={(node) => {
                  tabs.current[i] = node
                }}
                onClick={() => select(i)}
                aria-selected={i === active}
                aria-controls={uid + '-panel'}
                id={uid + '-tab-' + i}
                tabIndex={i === active ? 0 : -1}
              >
                <span className="nb-box" aria-hidden="true">
                  <svg viewBox="0 0 30 30" overflow="visible" fill="none">
                    <path d="M3 7Q6 6 24 6L25 27L3 28Z" stroke="currentColor" strokeWidth="1.7" />
                    <path
                      className="nb-tick"
                      d="M6 14Q12 21 13 23Q17 14 29 1"
                      stroke="var(--ember)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength="1"
                    />
                  </svg>
                </span>
                <span>{item.name}</span>
              </button>
            ))}
          </div>
          <div className="nb-actions">
            <a className="nb-more" href="#burger">
              Explore the burger
            </a>
            <a
              className="nb-more"
              href="/press/Bobby-Stearns-Kitchen-Notes.pdf"
              onClick={() => count('download')}
              download
              aria-label="Download five illustrated kitchen notes, PDF"
            >
              Save all five cards <small>PDF</small>
            </a>
          </div>
        </div>
        <div className="nb-pile">
          <article
            className="nb-sheet"
            tabIndex={0}
            role="tabpanel"
            id={uid + '-panel'}
            aria-labelledby={uid + '-tab-' + active}
          >
            <div key={note.id} className="nb-page">
              <div className="nb-top">
                <Drawing active={active} />
                <div className="nb-caption" aria-hidden="true">
                  {note.caption}
                  <svg viewBox="0 0 130 13" fill="currentColor">
                    <path d="M1 9Q52 -1 128 4Q65 5 4 12ZM15 11Q101 4 117 8Q53 9 15 13Z" />
                  </svg>
                </div>
              </div>
              <h2>{note.heading}</h2>
              <p>{note.first}</p>
              <p>{note.last}</p>
              {note.id === 'ribs' && (
                <button type="button" className="nb-play" onClick={() => play(2, 51.19)}>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="12" fill="var(--ember)" />
                    <path d="M9 6.5L18 12L9 17.5Z" fill="var(--night)" />
                  </svg>
                  Watch Bobby talk ribs
                </button>
              )}
              <div className="nb-credits">
                {note.sources.map(([label, url]) => (
                  <a href={url} key={label} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
