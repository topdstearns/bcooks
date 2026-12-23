import type { MetadataRoute } from 'next'
import { origin, publicHost } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!(await publicHost())) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/studio', '/api/'] },
    sitemap: origin + '/sitemap.xml',
  }
}
