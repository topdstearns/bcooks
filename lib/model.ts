import dishes from './content/dishes.json'
import press from './content/press.json'
import bios from './content/bios.json'
export const initial = { dishes, press, ...bios }
export type Collection = typeof initial
export type Dish = Collection['dishes'][number]
export type Story = Collection['press'][number]
export const photo = (file: string) => (file.startsWith('/api/photo/') ? file : '/images/' + file)
export const ig = 'https://www.instagram.com/bobbycookskc/'
export const topics = ['Press & interviews', 'Collaborations', 'Events', 'Other']
export type Inquiry = {
  id: string
  created: string
  name: string
  email: string
  topic: string
  message: string
  read: boolean
}
export const films = [
  {
    title: 'Fish Friday',
    show: 'FOX4 · Great Day KC',
    duration: '3:58',
    src: 'https://opheliasrestaurant.com/wp-content/uploads/GreatDayKC.mp4',
    poster: '/images/bobby-stearns.jpg',
    note: 'Bobby joins the Great Day KC crew to cook fish and talk about Friday service at Ophelia’s.',
  },
  {
    title: 'Mother’s Day',
    show: 'KMBC 9 · Independence',
    duration: '1:28',
    src: 'https://opheliasrestaurant.com/wp-content/uploads/Mothers-Day-KMBC-2026.mp4',
    poster: '/images/project-01-avatar-03.jpg',
    note: 'A look at Mother’s Day preparations on Independence Square with Bobby and the team at Ophelia’s.',
  },
  {
    title: 'Behind Polly-Q',
    show: 'Brand collaboration · Polly’s Pop',
    duration: '1:08',
    src: '/film/polly.mp4',
    poster: '/film/portrait.webp',
    note: 'Bobby introduces the barbecue sauces he helped develop with Polly’s Pop and shares his favorite pairings.',
  },
]
export const events = ['view', 'film', 'dish', 'press', 'download'] as const
export function count(key: (typeof events)[number]) {
  if (
    typeof document === 'undefined' ||
    navigator.doNotTrack === '1' ||
    !document.querySelector('[data-counts="enabled"]')
  )
    return
  void fetch('/api/event', {
    method: 'POST',
    body: JSON.stringify({ key }),
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
  }).catch(() => {})
}
