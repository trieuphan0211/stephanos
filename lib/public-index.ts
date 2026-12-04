import { db } from '@/db'
import { entries, hiddenPages } from '@/db/schema'
import { publicEntryWhere } from '@/lib/visibility-core'

// Chỉ mục nhỏ các đường dẫn CÔNG KHAI, cho proxy.ts trả 404 thật (trước khi streaming bắt đầu).
// Cache trong bộ nhớ, TTL 60s. Trễ không gây lộ dữ liệu: trang vẫn tự kiểm tra và chỉ đọc nhánh public.

type Index = { entries: Set<string>; tags: Set<string>; years: Set<string>; hidden: Set<string>; at: number }
const TTL = 60_000
let current: Index | undefined
let inflight: Promise<Index> | undefined

async function load(): Promise<Index> {
  const rows = await db
    .select({ c: entries.collection, s: entries.slug, tags: entries.tags, date: entries.date })
    .from(entries)
    .where(publicEntryWhere())
  const hidden = await db.select({ page: hiddenPages.page }).from(hiddenPages)
  const idx: Index = { entries: new Set(), tags: new Set(), years: new Set(), hidden: new Set(hidden.map((h) => h.page)), at: Date.now() }
  for (const r of rows) {
    idx.entries.add(`${r.c}/${r.s}`)
    for (const t of r.tags) idx.tags.add(t)
    // Năm có trang /year: cùng quy tắc với publicYears() (papers dùng năm xuất bản nên không tính).
    if (r.date && r.c !== 'papers') idx.years.add(r.date.slice(0, 4))
  }
  return idx
}

export async function publicIndex(): Promise<Index> {
  if (current && Date.now() - current.at < TTL) return current
  inflight ??= load().finally(() => (inflight = undefined))
  current = await inflight
  return current
}
