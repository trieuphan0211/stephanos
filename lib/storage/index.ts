import 'server-only'
import { localBodyStore, localFileStore } from './local'
import { supabaseBodyStore, supabaseFileStore } from './supabase'
import type { BodyStore, FileStore } from './types'

export * from './types'

/** STORAGE_DRIVER=local (mặc định khi dev) | supabase (bắt buộc trên Vercel). */
export function storageDriver(): 'local' | 'supabase' {
  const d = process.env.STORAGE_DRIVER ?? 'local'
  if (d !== 'local' && d !== 'supabase') throw new Error(`STORAGE_DRIVER không hợp lệ: ${d}`)
  if (d === 'local' && process.env.VERCEL) throw new Error('Trên Vercel phải dùng STORAGE_DRIVER=supabase')
  return d
}

export const bodyStore = (): BodyStore => (storageDriver() === 'supabase' ? supabaseBodyStore : localBodyStore)
export const fileStore = (): FileStore => (storageDriver() === 'supabase' ? supabaseFileStore : localFileStore)
