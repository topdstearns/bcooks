import { initial, type Collection } from './model'
import { read, ready } from './store'
export async function loadEdition() {
  const row = ready() ? await read('editorial') : null
  return row
    ? { content: JSON.parse(row.value) as Collection, version: row.version }
    : { content: initial, version: 0 }
}

// Only public pages can fall back to the packaged edition during an outage.
// The studio must fail visibly to avoid confusing this with the latest version.
export async function loadPublicEdition() {
  try {
    const editorial = await loadEdition()
    return { ...editorial, connected: ready() }
  } catch {
    console.error('Editorial storage unavailable. Serving the packaged portfolio.')
    return { content: initial, version: 0, connected: false }
  }
}
