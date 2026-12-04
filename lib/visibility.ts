import 'server-only'
import { cacheTag } from 'next/cache'
import { and, asc, eq, sql } from 'drizzle-orm'
import { db } from '@/db'
import { entries, type EntryRow } from '@/db/schema'
import type { OwnerSession, ViewerArg } from '@/lib/auth/owner'
import type { Entry, EntrySummary } from '@/lib/entries/types'
import { COLLECTIONS, type CollectionName, type EntryData } from '@/lib/schemas/collections'
import { isCollectionPublic, publicEntryWhere } from '@/lib/visibility-core'

// ─────────────────────────────────────────────────────────────────────────────
// QUY TẮC RIÊNG TƯ (đọc kỹ trước khi sửa):
// 1. Khách ('public') chỉ thấy entry: collection công khai (không alwaysPrivate, thuộc khu vực
//    trong NEXT_PUBLIC_SECTIONS) VÀ private=false VÀ draft=false. Lọc bằng SQL.
// 2. Chỉ hàm public mới được "use cache". Hàm owner KHÔNG BAO GIỜ cache (tránh lọt cache chung).
// 3. Nhánh owner bắt buộc có OwnerSession (chỉ requireOwner() tạo được, sau khi kiểm tra session).
// ─────────────────────────────────────────────────────────────────────────────

export { isCollectionPublic, isEntryPublic, publicEntryWhere } from '@/lib/visibility-core'

const summaryColumns = {
  id: entries.id,
  collection: entries.collection,
  slug: entries.slug,
  title: entries.title,
  tags: entries.tags,
  private: entries.private,
  draft: entries.draft,
  date: entries.date,
  data: entries.data,
  updatedAt: entries.updatedAt,
}

type SummaryRow = Pick<EntryRow, keyof typeof summaryColumns>

/** Parse `data` theo schema. Dữ liệu hỏng thì bỏ qua (và log), không làm sập trang. */
function toSummary<C extends CollectionName>(c: C, row: SummaryRow): EntrySummary<C> | null {
  const parsed = COLLECTIONS[c].schema.safeParse(row.data)
  if (!parsed.success) {
    console.error(`[visibility] data không hợp lệ: ${c}/${row.slug}`, parsed.error.issues)
    return null
  }
  return { ...row, collection: c, data: parsed.data as EntryData<C> }
}

const orderBy = [sql`${entries.date} desc nulls last`, asc(entries.title)]

// ── Public (có cache) ────────────────────────────────────────────────────────

async function publicList<C extends CollectionName>(c: C): Promise<EntrySummary<C>[]> {
  'use cache'
  cacheTag('entries', `entries:${c}`)
  if (!isCollectionPublic(c)) return []
  const rows = await db
    .select(summaryColumns)
    .from(entries)
    .where(and(eq(entries.collection, c), publicEntryWhere()))
    .orderBy(...orderBy)
  return rows.map((r) => toSummary(c, r)).filter((e) => e !== null)
}

async function publicOne<C extends CollectionName>(c: C, slug: string): Promise<Entry<C> | null> {
  'use cache'
  cacheTag('entries', `entries:${c}`)
  if (!isCollectionPublic(c)) return null
  const [row] = await db
    .select({ ...summaryColumns, body: entries.body })
    .from(entries)
    .where(and(eq(entries.collection, c), eq(entries.slug, slug), publicEntryWhere()))
    .limit(1)
  if (!row) return null
  const s = toSummary(c, row)
  return s && { ...s, body: row.body }
}

// ── Owner (KHÔNG cache) ──────────────────────────────────────────────────────

async function ownerList<C extends CollectionName>(c: C, _owner: OwnerSession): Promise<EntrySummary<C>[]> {
  const rows = await db
    .select(summaryColumns)
    .from(entries)
    .where(eq(entries.collection, c))
    .orderBy(...orderBy)
  return rows.map((r) => toSummary(c, r)).filter((e) => e !== null)
}

async function ownerOne<C extends CollectionName>(c: C, slug: string, _owner: OwnerSession): Promise<Entry<C> | null> {
  const [row] = await db
    .select({ ...summaryColumns, body: entries.body })
    .from(entries)
    .where(and(eq(entries.collection, c), eq(entries.slug, slug)))
    .limit(1)
  if (!row) return null
  const s = toSummary(c, row)
  return s && { ...s, body: row.body }
}

// ── API dùng trong toàn app ──────────────────────────────────────────────────

/** Danh sách entry người xem được phép thấy (mới nhất trước). */
export function getVisible<C extends CollectionName>(c: C, viewer: ViewerArg): Promise<EntrySummary<C>[]> {
  return viewer === 'public' ? publicList(c) : ownerList(c, viewer)
}

/** Một entry theo slug, hoặc null nếu không tồn tại / không được phép xem. */
export function getVisibleEntry<C extends CollectionName>(c: C, slug: string, viewer: ViewerArg): Promise<Entry<C> | null> {
  return viewer === 'public' ? publicOne(c, slug) : ownerOne(c, slug, viewer)
}

/** (Owner) Một entry theo id, dùng cho trang sửa trong /admin. */
export async function getEntryById(id: string, _owner: OwnerSession): Promise<Entry | null> {
  const [row] = await db
    .select({ ...summaryColumns, body: entries.body })
    .from(entries)
    .where(eq(entries.id, id))
    .limit(1)
  if (!row || !(row.collection in COLLECTIONS)) return null
  const s = toSummary(row.collection as CollectionName, row)
  return s && { ...s, body: row.body }
}

/** (Owner) Số entry theo collection, cho trang tổng quan admin. */
export async function countByCollection(_owner: OwnerSession): Promise<Record<string, number>> {
  const rows = await db
    .select({ c: entries.collection, n: sql<number>`count(*)::int` })
    .from(entries)
    .groupBy(entries.collection)
  return Object.fromEntries(rows.map((r) => [r.c, r.n]))
}

/** (Owner) Số entry theo collection và trạng thái: công khai / nháp / riêng tư (nháp tính trước riêng tư). */
export async function countByStatus(_owner: OwnerSession): Promise<Record<string, { public: number; draft: number; private: number }>> {
  const rows = await db
    .select({ c: entries.collection, p: entries.private, d: entries.draft, n: sql<number>`count(*)::int` })
    .from(entries)
    .groupBy(entries.collection, entries.private, entries.draft)
  const out: Record<string, { public: number; draft: number; private: number }> = {}
  for (const r of rows) {
    const o = (out[r.c] ??= { public: 0, draft: 0, private: 0 })
    if (r.d) o.draft += r.n
    else if (r.p) o.private += r.n
    else o.public += r.n
  }
  return out
}
