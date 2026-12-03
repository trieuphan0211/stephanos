import 'server-only'
import { localBodyStore, localFileStore } from './local'
import type { BodyStore, FileStore } from './types'

export * from './types'

/** STORAGE_DRIVER=local (mặc định) | supabase. Bản supabase thêm ở GĐ3. */
function driver(): 'local' | 'supabase' {
  const d = process.env.STORAGE_DRIVER ?? 'local'
  if (d !== 'local' && d !== 'supabase') throw new Error(`STORAGE_DRIVER không hợp lệ: ${d}`)
  return d
}

export function bodyStore(): BodyStore {
  if (driver() === 'supabase') throw new Error('Supabase storage sẽ có ở GĐ3')
  return localBodyStore
}

export function fileStore(): FileStore {
  if (driver() === 'supabase') throw new Error('Supabase storage sẽ có ở GĐ3')
  return localFileStore
}
