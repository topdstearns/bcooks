import { redirect } from 'next/navigation'
import { ready } from '@/lib/store'
export const dynamic = 'force-dynamic'
import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } }
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  if (!ready()) redirect('/')
  return children
}
