import type { MetadataRoute } from 'next'
import { origin, publicHost } from '@/lib/seo'

export const dynamic = 'force-dynamic'
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await publicHost()) ? [{ url: origin + '/' }, { url: origin + '/notes' }, { url: origin + '/media' }] : []
}
