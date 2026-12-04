import 'server-only'
import { localBodyStore, localFileStore } from './local'
import { supabaseBodyStore, supabaseFileStore } from './supabase'
import type { BodyStore, FileStore } from './types'

export * from './types'

/** STORAGE_DRIVER=local (mặc định khi dev) | supabase (bắt buộc trên Vercel). */
export function storageDriver(): 'local' | 'supabase' {
  const d = process.env.STORAGE_DRIVER ?? 'local'
  if (d !== 'local' && d !== 'supabase') throw new Error(`Invalid STORAGE_DRIVER: ${d}`)
  if (d === 'local' && process.env.VERCEL) throw new Error('On Vercel, STORAGE_DRIVER must be supabase')
  return d
}

export const bodyStore = (): BodyStore => (storageDriver() === 'supabase' ? supabaseBodyStore : localBodyStore)
export const fileStore = (): FileStore => (storageDriver() === 'supabase' ? supabaseFileStore : localFileStore)
