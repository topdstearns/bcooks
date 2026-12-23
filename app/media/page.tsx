import { pageMetadata } from '@/lib/seo'
import { loadPublicEdition } from '@/lib/data'
import { preview } from '@/lib/store'
import Portfolio from '../Portfolio'
export const dynamic = 'force-dynamic'
const pageInfo = {
  title: 'Media room',
  description:
    'TV appearances, interviews, recipes, downloadable photographs, biographies and press kit for Kansas City chef Bobby Stearns.',
}
export default async function Media() {
  const { content, connected } = await loadPublicEdition()
  return <Portfolio connected={connected} content={content} preview={preview} media />
}

export async function generateMetadata() {
  return { ...pageInfo, ...(await pageMetadata('/media')) }
}
