import 'server-only'
import { cacheTag } from 'next/cache'
import { and, asc, eq, inArray, sql, type SQL } from 'drizzle-orm'
import { db } from '@/db'
import { entries, type EntryRow } from '@/db/schema'
import type { OwnerSession, ViewerArg } from '@/lib/auth/owner'
import type { Entry, EntrySummary } from '@/lib/entries/types'
import { COLLECTIONS, type CollectionName, type EntryData } from '@/lib/schemas/collections'
import { NAV, publicSections } from '@/lib/sections'

// ─────────────────────────────────────────────────────────────────────────────
// QUY TẮC RIÊNG TƯ (đọc kỹ trước khi sửa):
// 1. Khách ('public') chỉ thấy entry: collection công khai (không alwaysPrivate, thuộc khu vực
//    trong NEXT_PUBLIC_SECTIONS) VÀ private=false VÀ draft=false. Lọc bằng SQL.
// 2. Chỉ hàm public mới được "use cache". Hàm owner KHÔNG BAO GIỜ cache (tránh lọt cache chung).
// 3. Nhánh owner bắt buộc có OwnerSession (chỉ requireOwner() tạo được, sau khi kiểm tra session).
// ─────────────────────────────────────────────────────────────────────────────

// Kiểm tra lúc khởi động: cờ 🔒 trong menu phải khớp registry, tránh lệch giữa hai nơi.
for (const item of NAV) {
  const name = item.href.slice(1)
  if (name in COLLECTIONS && Boolean(item.private) !== COLLECTIONS[name as CollectionName].alwaysPrivate) {
    throw new Error(`NAV "${item.href}" lệch cờ private so với COLLECTIONS`)
  }
}

/** Collection có được hiện cho khách không. */
export function isCollectionPublic(c: CollectionName): boolean {
  const def = COLLECTIONS[c]
  return !def.alwaysPrivate && publicSections().includes(def.section)
}

/** Điều kiện SQL cho entry công khai. Dùng lại ở mọi truy vấn public (tags, year, search, sitemap...). */
export function publicEntryWhere(): SQL {
  const allowed = (Object.keys(COLLECTIONS) as CollectionName[]).filter(isCollectionPublic)
  if (allowed.length === 0) return sql`false`
  return and(
    inArray(entries.collection, allowed),
    eq(entries.private, false),
    eq(entries.draft, false),
  )!
}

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
  const rows = await db.select(summaryColumns).from(entries).where(eq(entries.collection, c)).orderBy(...orderBy)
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

/** Entry có công khai không (dùng cho script kiểm tra và hiển thị 🔒). */
export function isEntryPublic(e: Pick<EntrySummary, 'collection' | 'private' | 'draft'>): boolean {
  return isCollectionPublic(e.collection) && !e.private && !e.draft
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
