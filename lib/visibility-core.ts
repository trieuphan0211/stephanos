import { and, eq, inArray, sql, type SQL } from 'drizzle-orm'
import { entries, hiddenPages } from '@/db/schema'
import type { EntrySummary } from '@/lib/entries/types'
import { COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'
import { NAV, publicSections } from '@/lib/sections'

// Phần LÕI của quy tắc riêng tư: thuần (không cache, không session), dùng chung cho
// trang (qua lib/visibility.ts), proxy.ts và các script kiểm tra. Xem quy tắc ở lib/visibility.ts.

// Kiểm tra lúc khởi động: cờ 🔒 trong menu phải khớp registry, tránh lệch giữa hai nơi.
for (const item of NAV) {
  const name = item.href.slice(1)
  if (name in COLLECTIONS && Boolean(item.private) !== COLLECTIONS[name as CollectionName].alwaysPrivate) {
    throw new Error(`NAV "${item.href}" private flag does not match COLLECTIONS`)
  }
}

/** Collection có được hiện cho khách không. */
export function isCollectionPublic(c: CollectionName): boolean {
  const def = COLLECTIONS[c]
  return !def.alwaysPrivate && publicSections().includes(def.section)
}

/**
 * Điều kiện SQL cho entry công khai. Dùng lại ở mọi truy vấn public (tags, year, search, sitemap...).
 * Collection bị ẩn ở /admin/pages (bảng hidden_pages) bị loại ngay trong SQL, nên mọi nơi tự khớp.
 */
export function publicEntryWhere(): SQL {
  const allowed = (Object.keys(COLLECTIONS) as CollectionName[]).filter(isCollectionPublic)
  if (allowed.length === 0) return sql`false`
  return and(
    inArray(entries.collection, allowed),
    eq(entries.private, false),
    eq(entries.draft, false),
    sql`${entries.collection} not in (select ${hiddenPages.page} from ${hiddenPages})`,
  )!
}

/** Entry có công khai không (dùng cho script kiểm tra và hiển thị 🔒). */
export function isEntryPublic(e: Pick<EntrySummary, 'collection' | 'private' | 'draft'>): boolean {
  return isCollectionPublic(e.collection) && !e.private && !e.draft
}
