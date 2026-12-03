import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'
import { assertSafePath, type BodyStore, type Bucket, type FileStore } from './types'

// Bucket trên Supabase Storage (tên thật). Chỉ server (secret key) truy cập bucket private.
// KHÔNG đặt tên bucket là "public": trùng với đoạn /object/info/public/<bucket> trong API của
// Supabase (đã gặp lỗi: info() trên bucket tên "public" bị hiểu nhầm thành bucket khác).
export const BUCKETS = {
  content: { public: false },
  'uploads-public': { public: true },
  'uploads-private': { public: false },
} as const

/** Tên bucket logic trong app → tên bucket thật trên Supabase. */
const physical = (b: Bucket) => (b === 'public' ? 'uploads-public' : 'uploads-private')

let client: SupabaseClient | undefined
/** Client dùng SECRET key: chỉ chạy ở server, không bao giờ gửi xuống trình duyệt. */
export function supabaseAdmin(): SupabaseClient {
  if (client) return client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Thiếu SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY')
  if (key.startsWith('sb_publishable_')) throw new Error('SUPABASE_SERVICE_ROLE_KEY phải là secret key (sb_secret_...), không phải publishable key')
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return client
}

const unwrap = <T>(r: { data: T | null; error: unknown }, what: string): T => {
  if (r.error) throw new Error(`Supabase ${what}: ${(r.error as Error).message ?? String(r.error)}`)
  if (r.data === null) throw new Error(`Supabase ${what}: không có dữ liệu trả về`)
  return r.data
}

const content = () => supabaseAdmin().storage.from('content')

export const supabaseBodyStore: BodyStore = {
  async read(path) {
    assertSafePath(path)
    const r = await content().download(path)
    if (r.error) {
      if ((r.error as { status?: number }).status === 404 || /not.?found/i.test(r.error.message)) return null
      throw new Error(`Supabase download: ${r.error.message}`)
    }
    const text = await r.data.text()
    const info = unwrap(await content().info(path), 'info')
    return { text, etag: info.etag ?? '' }
  },
  async write(path, text) {
    assertSafePath(path)
    unwrap(
      await content().upload(path, new Blob([text], { type: 'text/markdown; charset=utf-8' }), {
        upsert: true,
        contentType: 'text/markdown; charset=utf-8',
        cacheControl: '0',
      }),
      'upload',
    )
    const info = unwrap(await content().info(path), 'info')
    return { etag: info.etag ?? '' }
  },
  async remove(path) {
    assertSafePath(path)
    unwrap(await content().remove([path]), 'remove')
  },
  async list() {
    // Mỗi collection là một "thư mục"; list() không đệ quy nên duyệt từng thư mục.
    const out: { path: string; etag: string }[] = []
    for (const c of COLLECTION_NAMES) {
      for (let offset = 0; ; offset += 1000) {
        const items = unwrap(await content().list(c, { limit: 1000, offset }), 'list')
        for (const it of items) {
          if (it.id && it.name.endsWith('.md')) out.push({ path: `${c}/${it.name}`, etag: String(it.metadata?.eTag ?? '') })
        }
        if (items.length < 1000) break
      }
    }
    return out
  },
}

export const supabaseFileStore: FileStore = {
  async createUploadUrl(bucket, path) {
    assertSafePath(path)
    const d = unwrap(await supabaseAdmin().storage.from(physical(bucket)).createSignedUploadUrl(path), 'createSignedUploadUrl')
    return { url: d.signedUrl, headers: {} }
  },
  async stat(bucket, path) {
    assertSafePath(path)
    const r = await supabaseAdmin().storage.from(physical(bucket)).info(path)
    if (r.error) return null
    return { size: r.data.size ?? 0 }
  },
  async remove(bucket, path) {
    assertSafePath(path)
    unwrap(await supabaseAdmin().storage.from(physical(bucket)).remove([path]), 'remove')
  },
  async url(bucket, path, opts) {
    assertSafePath(path)
    if (bucket === 'public') return supabaseAdmin().storage.from(physical('public')).getPublicUrl(path).data.publicUrl
    const d = unwrap(
      await supabaseAdmin().storage.from(physical('private')).createSignedUrl(path, opts?.expiresIn ?? 300),
      'createSignedUrl',
    )
    return d.signedUrl
  },
}
