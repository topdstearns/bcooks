import { headers } from 'next/headers'
import type { Metadata } from 'next'

export const origin = 'https://www.bcooks.com'

export async function publicHost() {
  const host = (await headers()).get('host')?.toLowerCase()
  return process.env.VERCEL_ENV === 'production' && (host === 'www.bcooks.com' || host === 'bcooks.com')
}

export async function pageMetadata(path: '/' | '/media' | '/notes'): Promise<Metadata> {
  if (!(await publicHost())) return { robots: { index: false, follow: false } }
  return {
    robots: { index: true, follow: true },
    alternates: { canonical: origin + path },
  }
}
