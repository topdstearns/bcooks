'use client'

import { useId, useState, useRef, type KeyboardEvent } from 'react'

const PAPER = '#f7f4eb'
const INK = '#181816'
const CHILI = '#ce3617'
const pitch = 'https://www.thepitchkc.com/ophelias-bobby-stearns-helps-us-construct-the-perfect-burger/'

const fillings = [
  {
    title: 'Brioche & sauce',
    note: 'Bobby starts with equal parts mayo, ketchup and mustard. A few squeezes of Sriracha give the soft brioche a little heat.',
    apart: 129,
    stacked: 298,
  },
  {
    title: 'Cold kosher dills',
    note: 'The pickles go on cold. They bring a sharp crunch just as you bite into all that hot, buttery filling.',
    apart: 212,
    stacked: 320,
  },
  {
    title: 'Muenster',
    note: 'Bobby picked a block of Muenster from the cooler. A slice goes over the peppers, catching the loose strips as the cheese softens.',
    apart: 297,
    stacked: 337,
  },
  {
    title: 'Peppers & onion',
    note: 'Red and yellow bell peppers, one yellow onion and real butter. Bobby cuts the vegetables into thin strips and gives them time to turn sweet over low heat.',
    apart: 378,
    stacked: 354,
  },
  {
    title: 'Butterflied brat',
    note: 'The grill is for the bratwurst. Bobby splits a Sheboygan brat lengthwise and opens it flat so you get a little sausage in every bite.',
    apart: 457,
    stacked: 380,
  },
  {
    title: 'Pan-seared chuck',
    note: 'The patty gets a hot skillet. Bobby likes the broad crust it gives 80/20 chuck. His whole seasoning list is sea salt and pepper.',
    apart: 537,
    stacked: 414,
  },
  {
    title: 'Brioche base',
    note: 'It all rests on the bottom half of a fresh bakery roll. That last bite of brioche gets the juices from the beef, the brat and the peppers.',
    apart: 632,
    stacked: 459,
  },
] as const

// The illustration is original linework. Each ink pattern is scoped to one
// instance so the full notebook and a smaller preview can coexist.
type Marks = {
  fine: string
  hatch: string
  cross: string
  dots: string
  crumb: string
  grain: string
  pickle: string
}
function Blocks({ id }: { id: string }) {
  return (
    <defs>
      <pattern
        id={id + 'fine'}
        width="3.4"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(29)"
      >
        <path d="M1 -2l.23 5L1 7v5" stroke="currentColor" strokeWidth="1" fill="none" />
      </pattern>
      <pattern
        id={id + 'hatch'}
        width="5.8"
        height="10"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-39)"
      >
        <path d="M1 -2L.6 2l.3 4L1 12M3.9 -1v4l.27 8" stroke="currentColor" strokeWidth="1.14" fill="none" />
      </pattern>
      <pattern id={id + 'cross'} width="7" height="8.2" patternUnits="userSpaceOnUse">
        <path
          d="M-1 -1L8 9.2M-1 9.2L8 -1 M-1 6L1 9 M6 -1L8 2M-1 2L1 -1M6 9L8 6"
          stroke="currentColor"
          strokeWidth="1.45"
          fill="none"
        />
      </pattern>
      <pattern
        id={id + 'dots'}
        width="8"
        height="7"
        patternUnits="userSpaceOnUse"
        fill="currentColor"
        stroke="none"
      >
        <circle cx="2" cy="2" r="1.1" />
        <circle cx="6" cy="5.5" r=".9" />
      </pattern>
      <pattern
        id={id + 'crumb'}
        width="39"
        height="25"
        patternUnits="userSpaceOnUse"
        strokeWidth="1.5"
        fill="none"
        stroke="currentColor"
      >
        <path d="M2 4l2 -1m1 3l1 -1m6 4q3 -4 7 -2M25 3h3M32 6l2 -1M9 19l2 -2m4 2h1m9 -8q1 3 4 1m-3 7l4 -1M2 14l3 -2m29 9h1" />
      </pattern>
      <pattern
        id={id + 'grain'}
        width="32"
        height="17"
        patternUnits="userSpaceOnUse"
        fill="none"
        strokeWidth="2.2"
        stroke="currentColor"
      >
        <path d="M2 3l2 2l4 -1l2 2m3 2q2 -4 5 -4m4 3l3 -3l4 2M5 12q2 -4 6 0m3 2l2 -2 3 2m3 -1l2 -2 4 1" />
      </pattern>
      <g id={id + 'pickle'} stroke="currentColor">
        <path
          d="M-58 0Q-59 13 -52 15Q-42 23 -24 23L-19 24Q-4 26 10 24Q35 24 47 18Q58 14 58 3L53 -3Z"
          fill="currentColor"
        />
        <path
          d="M-55 4Q-52 14 -36 17M-26 18l2 3M-18 19l3 3M-6 20l1 3M3 20l2 2M10 19l2 3M19 19l2 2M31 17v2M41 13l2 3M49 11l1 3M54 7v4"
          stroke={PAPER}
          strokeWidth="1.35"
        />
        <path
          d="M-58 0Q-60 -11 -40 -13L-35 -15Q-20 -16 -11 -18Q8 -19 15 -17L32 -15Q55 -13 58 -2Q60 9 36 15Q-1 23 -35 15Q-55 10 -58 0Z"
          fill={PAPER}
          strokeWidth="3.8"
        />
        <path d="M-50 1C-51 -16 39 -18 49 -2C57 11 -41 21 -50 1Z" strokeWidth="1.4" />
        <path
          d="M-45 0l3 -2m7 0l3 -3m3 11l6 -4m-6 -8l4 -1m9 3l4 -3m-4 14l6 -4m5 -11l3 3M1 7l2 -4m6 -10l3 4m1 9l5 -5m7 3l5 1m0 -11l4 3m4 3l2 -2"
          strokeWidth="2.7"
        />
        <path
          d="M-20 0q6 -3 12 1l-7 1ZM-3 -3q5 -5 10 1Zm10 4q4 -3 9 -2q-4 4 -9 2Z"
          fill="currentColor"
          strokeWidth="1.5"
        />
      </g>
    </defs>
  )
}

function Crown({ fine, hatch, dots, crumb }: Marks) {
  return (
    <>
      {/* Soft folds along the lower crust frame a little sauce. */}
      <path
        d="M-169 -22C-173 2 -154 14 -137 15Q-118 20 -105 23Q-88 27 -79 26Q-73 35 -60 32Q-44 29 -39 35Q-32 42 -23 36Q-18 32 -11 36Q-5 42 1 35Q8 31 20 35Q39 39 55 32Q60 31 67 36C78 49 84 42 84 34Q85 27 97 28L133 22Q163 18 170 -6L158 -31Z"
        fill={PAPER}
        strokeWidth="4"
      />
      <path
        d="M-167 -2C-150 7 -102 14 -91 12L-37 21L58 23L132 11L165 1Q154 15 130 17L74 26Q50 27 15 28Q-31 29 -55 24Q-118 19 -150 11Z"
        fill="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M-127 15l12 3m8 0l8 2m31 7l9 -1m9 0l11 2m6 1h3m94 -1q10 -1 13 8m0 2v1m15 -15l7 -1m13 -2l7 -2"
        strokeWidth="2.2"
      />
      <path
        d="M-170 -16Q-164 -58 -134 -76C-103 -106 -48 -117 -9 -115Q26 -118 56 -111Q118 -102 147 -65Q168 -42 172 -7C174 8 145 11 129 13C66 24 -96 24 -153 4Q-173 -1 -170 -16Z"
        fill={PAPER}
        strokeWidth="4.7"
      />
      <path
        d="M-164 -25Q-157 -49 -133 -72L-126 -73Q-153 -41 -146 -23Q-143 -8 -103 -4Q-114 -11 -108 -21Q-101 -1 -42 4Q13 14 65 4Q124 -6 124 -27Q119 -35 126 -55Q146 -65 109 -86Q153 -69 157 -30L167 -6Q162 14 54 17Q-152 19 -163 -9Z"
        fill={fine}
        stroke="none"
      />
      <path
        d="M-164 -23Q-157 -6 -82 3C25 18 142 -3 150 -25C156 -33 149 -55 135 -70Q153 -58 167 -16Q181 10 88 15Q-11 24 -114 10Q-172 2 -164 -23Z"
        fill={hatch}
        stroke="none"
      />
      <path
        d="M-142 -49Q-115 -98 -40 -106Q-76 -97 -86 -78Q-97 -56 -60 -65Q-90 -42 -66 -26Q-115 -24 -121 -35Q-139 -24 -142 -49ZM32 -88Q74 -85 101 -64Q122 -25 87 -17Q55 -3 31 -12Q87 -26 80 -40Q101 -53 32 -88Z"
        fill={dots}
        stroke="none"
      />
      <path
        d="M-152 -45Q-109 -94 -16 -101Q61 -109 123 -61L151 -14Q-3 20 -149 -20Z"
        fill={crumb}
        stroke="none"
      />
      <path
        d="M-154 -26Q-147 -66 -101 -85M-106 -78Q-72 -108 -14 -106M-118 -64Q-108 -72 -100 -75M88 -91Q113 -82 120 -70M124 -67Q137 -56 138 -45M145 -47Q155 -27 149 -20M-149 -11Q-124 -1 -99 0M-76 4Q-35 11 3 9M22 9Q61 9 91 4M116 -2Q141 -8 151 -16"
        strokeWidth="2.3"
      />
      <path
        d="M-103 -57Q-85 -71 -69 -79M-103 -51L-93 -57M-68 -84Q-40 -97 -17 -96M-78 -43Q-71 -48 -67 -49M-92 -26l5 -3M15 -96Q39 -97 57 -88M64 -86l4 2M84 -68l10 6M109 -53Q119 -36 114 -26M-115 -18l18 5M44 -10Q87 -15 97 -24M-38 -4q8 2 20 1"
        strokeWidth="2"
      />
      <path
        d="M-167 -23Q-171 0 -122 4Q-162 12 -170 -7ZM165 -21Q169 -4 128 6Q171 3 169 -9ZM-88 13L37 17Q-53 21 -88 13Z"
        fill="currentColor"
        strokeWidth="1.1"
      />
    </>
  )
}

function Pickles({ pickle }: Marks) {
  return (
    <>
      <use href={pickle} transform="translate(-103,-4) rotate(5) scale(.92)" />
      <use href={pickle} transform="translate(4,-8) rotate(3) scale(1.14,.99)" />
      <use href={pickle} transform="translate(109,-3) rotate(-8) scale(.9)" />
      <use href={pickle} transform="translate(-56,7) rotate(6) scale(.97)" />
      <use href={pickle} transform="translate(56,8) rotate(-5)" />
    </>
  )
}

function Muenster({ fine, dots }: Marks) {
  return (
    <>
      <path
        d="M-178 -8L-173 3L-67 27Q-56 29 -48 37Q-42 44 -36 36L-24 31Q16 41 54 43Q61 44 68 39L128 16Q151 10 173 9L182 -1L178 -9Z"
        fill="currentColor"
        strokeWidth="3"
      />
      <path
        d="M-178 -8Q-158 -9 -118 -18L-65 -33Q-56 -39 -45 -36Q-33 -34 -15 -37Q-5 -40 31 -33Q56 -28 100 -27Q117 -27 132 -20Q164 -10 180 -8Q186 -7 176 -3L127 7Q87 18 69 34Q58 42 43 38L4 32Q-49 20 -76 24Q-126 17 -153 4Z"
        fill={PAPER}
        strokeWidth="3.8"
      />
      <path
        d="M-162 -9L-69 -24Q-48 -10 -9 -18Q54 -28 108 -19Q145 -9 156 -8Q113 -5 96 10Q83 20 61 27L41 19Q37 9 15 9Q-14 -2 -81 -1Z"
        fill={dots}
        stroke="none"
      />
      <path
        d="M-154 0Q-113 11 -94 9Q-62 5 -59 16L-9 23Q11 22 46 31Q62 39 87 19L65 35L57 38L-19 25L-71 24Z"
        fill={fine}
        stroke="none"
      />
      <path
        d="M-133 -1Q-99 16 -68 10Q-48 7 -39 14M-90 16l9 2M-36 19Q-7 19 15 25M46 31Q60 36 68 27L82 17M86 14L96 11M-153 -7l13 -1M-108 -13q32 -6 43 -12M111 -17l23 3M115 3l38 -9"
        strokeWidth="2.1"
      />
      <path
        d="M-55 -14q6 -4 12 0q-2 5 -12 0M-16 0q8 -5 17 0q-6 6 -17 0M45 -8q7 -4 13 0q-2 4 -13 0M83 -2q4 -3 8 -1q-6 3 -8 1"
        strokeWidth="1.5"
        fill={PAPER}
      />
    </>
  )
}
function Peppers({ hatch, dots }: Marks) {
  // Broad intertwined ribbons of onion and pepper with bright cut edges.
  const ribbons = [
    'M-154 7Q-142 -21 -117 -12Q-55 4 -41 -19',
    'M-92 -7Q-91 -27 -40 -18T25 -15Q81 -32 114 -12',
    'M-27 -6Q-5 -21 48 -7T136 -14Q154 -17 139 -4',
    'M-121 -9C-149 21 -39 -15 22 11',
    'M35 -6C34 27 84 -11 109 6Q155 24 154 3',
    'M-103 1Q-49 -4 1 -10T84 -2Q104 3 127 3',
    'M-154 -9Q-179 11 -136 13C-106 12 -74 -13 -58 11',
    'M139 -4Q113 -5 95 7C73 25 39 -5 8 8Q-18 15 -28 10',
    'M-110 13C-70 36 -41 -7 0 10Q28 27 54 14',
    'M66 14Q77 25 106 12Q129 2 154 15',
    'M-51 13Q-22 29 18 18',
  ]
  return (
    <>
      <path
        d="M-162 9Q-170 -10 -123 -14L-82 -24Q-44 -28 -15 -22L22 -23L91 -16L126 -14Q159 -9 170 9L136 17L100 21L23 23L-89 21Z"
        fill="currentColor"
      />
      {ribbons.map((d, i) => (
        <g key={i}>
          <path d={d} strokeWidth={i % 3 ? 17 : 19} />
          <path d={d} strokeWidth={i % 3 ? 10 : 12} stroke={PAPER} />
          <path
            d={d}
            strokeWidth={i % 3 === 1 ? 6 : 3}
            transform="translate(0 1)"
            stroke={i % 3 === 2 ? hatch : i % 3 ? dots : 'currentColor'}
          />
        </g>
      ))}
      <path
        d="M-155 3l6 1m27 3l6 -3M-83 12l-6 5M-28 12l11 4M6 -11l7 2M80 -6l6 2M120 13l7 -2"
        strokeWidth="2"
      />
    </>
  )
}

function Brat({ fine, crumb }: Marks) {
  return (
    <>
      <g transform="rotate(-3)">
        <path
          d="M-163 2Q-174 -22 -127 -25C-45 -27 9 -17 84 -25Q155 -36 163 -12Q167 -1 152 6Q177 27 138 32C42 42 -38 35 -134 23Q-169 20 -163 2Z"
          fill={PAPER}
          strokeWidth="4.2"
        />
        <path
          d="M-162 -2Q-161 5 -143 5L-113 0Q-23 -8 26 -2Q86 3 132 -6Q154 -8 160 -17Q165 -9 150 -2Q130 4 99 4C51 10 40 3 7 3Q-96 -2 -141 12Q-158 17 -162 -2Z"
          fill="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M-146 -15Q-108 -25 -36 -19T84 -18Q151 -28 149 -14Q132 -6 114 -7L-32 -7L-108 -7Q-169 4 -146 -15ZM-140 10Q-94 5 -5 6L40 6L141 4Q168 25 119 24Q-54 26 -140 10Z"
          strokeWidth="2"
          fill={crumb}
        />
        <path
          d="M-157 6Q-147 21 -124 18C-29 17 85 41 149 20L161 14Q171 25 145 31Q54 42 -63 30Q-169 25 -157 6Z"
          fill={fine}
          strokeWidth="1.8"
        />
        <path
          d="M-119 -24l16 23l7 -1l-12 -22M-68 -23l17 19l5 -1l-11 -18M-12 -21L3 -3L8 -3L-1 -20M46 -21l15 19l5 -1l-9 -18M92 -25l13 21l7 -1l-10 -21M128 -27l12 19l6 -1l-9 -16"
          fill="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M-108 7l-7 13h8l8 -14M-53 4l-9 20h7l10 -20M-3 4l-12 23l10 1L5 4M52 4L41 29h9L61 5M104 4L97 28h10l6 -24M143 2l-5 18l7 1l4 -15"
          strokeWidth="1.6"
          fill="currentColor"
        />
        <path
          d="M-154 -9l8 -6m0 22l2 3M-143 -9l8 -5m6 1l4 2M-75 17l7 -6M78 -16l7 4M119 13l7 -4M119 -13l5 3"
          strokeWidth="2"
        />
      </g>
    </>
  )
}
function Patty({ cross, grain }: Marks) {
  return (
    <>
      <path
        d="M-167 17L-169 5L-166 -12L-155 -14Q-151 -23 -138 -20L-132 -22Q-123 -29 -115 -23Q-106 -31 -94 -29L-86 -32Q-74 -34 -65 -30L-58 -33Q-46 -38 -39 -33L-33 -33Q-18 -36 -13 -34Q-8 -38 7 -33L23 -35L43 -31Q56 -34 67 -29Q75 -33 82 -30L95 -28Q105 -30 112 -25L127 -24L132 -19Q149 -21 150 -15Q159 -13 160 -8Q174 -6 168 8L171 19Q173 29 161 34Q149 43 127 38L112 46L86 43Q75 50 63 46L55 49L31 48Q29 52 14 49L-3 51L-16 49L-38 51L-54 47Q-60 51 -73 45L-90 46L-99 43Q-108 46 -117 39L-125 41Q-139 40 -142 35L-153 37L-156 32Q-170 31 -167 17Z"
        fill="currentColor"
        strokeWidth="4"
      />
      <path
        d="M-162 2Q-156 -14 -131 -17Q-83 -32 -25 -30L19 -29Q82 -31 136 -16L163 -5L149 6Q106 18 81 15L58 23Q30 20 -13 22L-59 18L-80 18L-122 10Q-152 11 -162 2Z"
        fill={PAPER}
        stroke="none"
      />
      <path
        d="M-161 -4Q-134 -22 -65 -25L41 -32Q67 -34 148 -14L161 -3Q142 12 40 20L-20 20Q-159 9 -161 -4Z"
        fill={grain}
        strokeWidth="3"
      />
      <path
        d="M-163 6L-129 11L-121 16L-96 15L-85 20L-52 20L-30 26L-14 24L7 28L17 25H50L78 19L91 20L119 14L131 15L144 9L154 10L161 4L165 21Q143 39 119 31L94 41L74 37L56 42L-22 45L-83 40L-121 35L-155 29Z"
        fill={PAPER}
        strokeWidth="2.4"
      />
      <path
        d="M-164 2Q-75 30 3 26Q130 20 166 2L170 24Q108 49 23 47Q-139 48 -166 21Z"
        fill={cross}
        strokeWidth="2.5"
      />
      <path
        d="M-150 10l2 13l5 3m9 -13l5 9l-3 5m19 -11l6 11h5m14 -7l3 9l13 7M-46 22l7 10l2 10m22 -15l7 5l9 -5l8 12M23 25l-4 11l-7 4M40 27l4 9l8 3M71 24l-6 15M99 22l-9 13M130 18l-11 6l4 12M149 13l-6 10"
        strokeWidth="4.5"
      />
      <path
        d="M-160 11l6 5m16 6l3 3m13 -6l5 2M-99 19l8 3m22 4l7 -1M-27 32l7 4M-3 28l4 3m30 1l4 1M48 29l6 -2M78 24l5 -1M105 21l5 -1M130 24l8 -6M148 11l7 -3"
        strokeWidth="2.8"
        stroke={PAPER}
      />
      <path
        d="M-138 -12l13 3m16 6l7 1M-91 -19l13 6m6 21l7 -2M-40 -27l11 4M-45 -5l6 -3M-16 11l10 -2M12 -18l9 2M32 8l11 1M67 -4l7 -2M76 -24l4 3M122 -12l13 5"
        strokeWidth="3"
      />
    </>
  )
}

function Heel({ fine, hatch, crumb, dots }: Marks) {
  return (
    <>
      <path
        d="M-163 -2L-153 30Q-152 48 -110 54C-43 67 45 67 122 52Q152 46 157 28L164 0Z"
        fill={PAPER}
        strokeWidth="4.6"
      />
      <path
        d="M-162 1L-144 16Q-128 39 -69 44C-12 50 56 47 115 33L149 8L163 -3L157 28Q152 43 122 50Q12 74 -117 51Q-153 46 -154 29Z"
        fill={fine}
        stroke="none"
      />
      <path
        d="M-151 28Q-141 44 -79 50Q-9 61 94 46Q133 39 158 17Q158 40 124 51Q20 72 -114 54Q-154 43 -151 28Z"
        fill={hatch}
        stroke="none"
      />
      <path
        d="M-140 39Q-117 51 -62 54M-111 26l8 3M-55 35l23 2M-12 45l4 -1M77 42l13 -3M118 33l6 -2M117 46q18 -4 26 -12"
        strokeWidth="2.6"
      />
      <path
        d="M-163 -1Q-164 -15 -118 -22Q-44 -35 48 -29Q141 -26 161 -9Q177 13 93 22C29 31 -86 28 -145 12Q-162 7 -163 -1Z"
        fill={PAPER}
        strokeWidth="4"
      />
      <path
        d="M-154 -1Q-139 -25 6 -25Q128 -23 153 -3Q145 13 43 19Q-103 22 -154 -1Z"
        fill={crumb}
        strokeDasharray="54 4 46 8 25 4 92 13"
        strokeWidth="1.8"
      />
      <path d="M-142 2L-101 -17L19 -24L142 -13L149 0L103 15L-111 17Z" fill={dots} stroke="none" />
      <path
        d="M-126 -3l14 -4M-88 -13l10 -1m-7 16l5 3m27 5l10 1M-39 -18l13 -1M-23 -4l7 2M39 -16h12M53 8l9 1M81 -3l5 2M120 0l10 -1"
        strokeWidth="2.1"
      />
    </>
  )
}

const drawings = [Crown, Pickles, Muenster, Peppers, Brat, Patty, Heel]

function BurgerArt({
  id,
  selected,
  closed,
  pick,
  toggle,
}: {
  id: string
  selected: number
  closed: boolean
  pick: (i: number) => void
  toggle: () => void
}) {
  const ink = (name: string) => 'url(#' + id + name + ')'
  const marks: Marks = {
    fine: ink('fine'),
    hatch: ink('hatch'),
    cross: ink('cross'),
    dots: ink('dots'),
    crumb: ink('crumb'),
    grain: ink('grain'),
    pickle: '#' + id + 'pickle',
  }
  const y = fillings[selected].apart + (selected === 0 ? -34 : selected === 6 ? 26 : 0)

  // Hit areas in the art mirror the keyboard controls in the ingredient list.
  // Paint in reverse order so the crown always covers the pickles as it settles.
  return (
    <svg
      viewBox="0 0 480 720"
      aria-hidden="true"
      focusable="false"
      className="bb-print"
      color={INK}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Blocks id={id} />
      <g
        className="bb-stage"
        style={{ transform: closed ? 'translate(240px, -66px) scale(1.17)' : 'translate(240px, 0) scale(1)' }}
      >
        <g className="bb-shade" style={{ transform: 'translateY(' + (closed ? 521 : 695) + 'px)' }}>
          <ellipse cx="2" cy="1" rx="169" ry="12" stroke="none" fill={marks.fine} />
          <path d="M-151 -2Q-110 -9 65 -5L146 0L122 4L-112 3Z" fill={INK} strokeWidth="1" />
          <path
            d="M-178 -1h21M-203 2h19m18 4l24 1M-110 10l78 2M-12 8h112M138 8l45 -3m4 0h4m-28 -6h19"
            strokeWidth="1.6"
          />
        </g>
        {drawings.map((_, reverseIndex) => {
          const i = drawings.length - 1 - reverseIndex
          const Layer = drawings[i]
          const at = closed ? fillings[i].stacked : fillings[i].apart
          const marked = !closed && i === selected
          return (
            <g
              key={i}
              className="bb-piece"
              style={{
                transform: 'translateY(' + at + 'px)',
                transitionDelay: (closed ? i : 6 - i) * 16 + 'ms',
                color: marked ? CHILI : INK,
              }}
              stroke="currentColor"
              color={marked ? CHILI : INK}
              onClick={() => (closed ? toggle() : pick(i))}
            >
              <rect
                width="370"
                height={i === 0 ? 163 : 76}
                x="-185"
                y={i === 0 ? -118 : -33}
                fill="transparent"
                stroke="none"
              />
              <Layer {...marks} />
            </g>
          )
        })}
      </g>
      <g
        className="bb-cue"
        style={{ transform: 'translate(240px,' + y + 'px)', opacity: closed ? 0 : 1 }}
        stroke={CHILI}
        fill={CHILI}
      >
        <path d="M-197 -7q-24 -18 -25 -13Q-224 -16 -197 -7M-196 1q-34 -4 -32 1Q-227 6 -196 1M-196 9q-22 5 -20 10Q-214 24 -196 9" />
        <circle cx="196" cy="0" r="4.3" />
        <path d="M200 0h33" strokeWidth="2" />
      </g>
    </svg>
  )
}

export function DinerPrint() {
  const id = 'quick' + useId().replace(/[^a-z0-9]/gi, '')
  return <BurgerArt id={id} selected={4} closed={true} pick={() => {}} toggle={() => {}} />
}
export default function Burger() {
  const id = 'burger-' + useId().replace(/[^a-z0-9_-]/gi, '')
  const [selected, select] = useState(4)
  const [closed, setClosed] = useState(false)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  const active = fillings[selected]
  const toggle = () => setClosed((value) => !value)
  const pick = (i: number) => {
    select(i)
    setClosed(false)
  }
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const delta =
      event.key === 'ArrowUp' || event.key === 'ArrowLeft'
        ? -1
        : event.key === 'ArrowDown' || event.key === 'ArrowRight'
          ? 1
          : 0
    if (!delta && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? fillings.length - 1
          : (selected + delta + fillings.length) % fillings.length
    pick(next)
    buttons.current[next]?.focus()
  }
  return (
    <section className="bb-stack" id="burger" aria-labelledby={id + '-title'}>
      <div className="frame bb-spread">
        <div className="bb-preamble">
          <p className="bb-issue">
            From the archive <span aria-hidden="true">/</span> July 2014
          </p>
          <h2 id={id + '-title'}>
            The burger
            <br />
            Bobby built<span>.</span>
          </h2>
          <p className="bb-deck">
            After lunch service, Bobby met <em>The Pitch</em>’s Angela Lutz at McGonigle’s Market to plan the
            perfect burger. First he ordered a pound of chuck. Then he asked for two brats.
          </p>
        </div>
        <div className="bb-drawing">
          <span className="bb-reader" role="status">
            {closed ? 'Burger assembled.' : 'Burger layers separated.'}
          </span>
          <BurgerArt id={id} selected={selected} closed={closed} pick={pick} toggle={toggle} />
          <button className="bb-toggle" type="button" onClick={toggle}>
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d={closed ? 'M2 5H22M2 19H22' : 'M2 9H22M2 15H22'} />
              <path d="M2 12H22" />
            </svg>
            {closed ? 'Pull apart' : 'Assemble'}
          </button>
        </div>
        <div className="bb-recipe">
          <p className="bb-pick">Explore a layer</p>
          <div className="bb-list" role="radiogroup" aria-label="Explore a layer" onKeyDown={move}>
            {fillings.map((layer, i) => (
              <button
                key={layer.title}
                ref={(el) => {
                  buttons.current[i] = el
                }}
                type="button"
                role="radio"
                aria-checked={i === selected}
                aria-controls={id + '-note'}
                tabIndex={i === selected ? 0 : -1}
                onClick={() => pick(i)}
              >
                <span>{layer.title}</span>
                <span aria-hidden="true" className="bb-mark" />
              </button>
            ))}
          </div>
          <label className="bb-select">
            <span>Explore a layer</span>
            <span className="bb-drop">
              <select
                value={selected}
                onChange={(e) => pick(Number(e.target.value))}
                aria-controls={id + '-note'}
              >
                {fillings.map((layer, i) => (
                  <option key={layer.title} value={i}>
                    {layer.title}
                  </option>
                ))}
              </select>
            </span>
          </label>
          <div id={id + '-note'} className="bb-note" role="status" aria-atomic="true">
            <p key={selected}>
              <span className="bb-reader">{active.title}. </span>
              {active.note}
            </p>
          </div>
          <a className="bb-credit" href={pitch} target="_blank" rel="noopener noreferrer">
            Read the story in The Pitch
          </a>
        </div>
      </div>
    </section>
  )
}
