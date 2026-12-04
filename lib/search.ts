import 'server-only'
import { and, sql, type SQL } from 'drizzle-orm'
import { db } from '@/db'
import { entries } from '@/db/schema'
import { COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'
import type { OwnerSession } from '@/lib/auth/owner'
import { publicEntryWhere } from '@/lib/visibility-core'

// Tìm kiếm full-text CÔNG KHAI trên cột `search` (tiêu đề > tags > thân bài, đã bỏ dấu).
// publicSearch luôn lọc bằng publicEntryWhere(); ownerSearch (mọi mục) bắt buộc nhận OwnerSession.
// Không cache: mỗi chuỗi tìm là một khóa cache mới, dễ phình bộ nhớ; truy vấn có chỉ mục GIN nên nhanh.

export type SearchHit = { collection: CollectionName; kind: string; slug: string; title: string }

const MAX_QUERY = 100
const MAX_TERMS = 8

/** Bỏ dấu giống unaccent của Postgres (đ → d), rồi tách thành các từ chỉ gồm chữ/số. */
export function searchTerms(q: string): string[] {
  const plain = q.slice(0, MAX_QUERY).normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()
  return [...new Set(plain.split(/[^\p{L}\p{N}]+/u).filter(Boolean))].slice(0, MAX_TERMS)
}

/** Tìm entry công khai. Mỗi từ khớp theo tiền tố ("trans" khớp "transformer"), mọi từ đều phải có. */
export function publicSearch(q: string, limit = 20): Promise<SearchHit[]> {
  return search(q, limit, publicEntryWhere())
}

/** (Owner) Tìm trong MỌI entry, kể cả riêng tư và nháp. Không cache. */
export function ownerSearch(q: string, _owner: OwnerSession, limit = 20): Promise<SearchHit[]> {
  return search(q, limit)
}

async function search(q: string, limit: number, where?: SQL): Promise<SearchHit[]> {
  const terms = searchTerms(q)
  if (terms.length === 0) return []
  // Từ chỉ còn chữ/số nên ghép thành tsquery an toàn; vẫn truyền dạng tham số.
  const tsq = terms.map((t) => `${t}:*`).join(' & ')
  const query = sql`to_tsquery('simple', ${tsq})`
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title })
    .from(entries)
    .where(and(where, sql`${entries.search} @@ ${query}`))
    .orderBy(sql`ts_rank(${entries.search}, ${query}) desc`, entries.title)
    .limit(limit)
  return rows.flatMap((r) => {
    const c = r.collection as CollectionName
    return COLLECTIONS[c] ? [{ collection: c, kind: COLLECTIONS[c].label, slug: r.slug, title: r.title }] : []
  })
}
