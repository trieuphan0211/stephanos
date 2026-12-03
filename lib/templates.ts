import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { CollectionName } from '@/lib/schemas/collections'

/** Đọc templates/<collection>.md và điền {{today}}, {{year}}. */
export async function renderTemplate(collection: CollectionName, now = new Date()): Promise<string> {
  const raw = await readFile(join(process.cwd(), 'templates', `${collection}.md`), 'utf8')
  const today = now.toISOString().slice(0, 10)
  return raw.replaceAll('{{today}}', today).replaceAll('{{year}}', today.slice(0, 4))
}
