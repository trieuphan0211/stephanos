import 'server-only'
import { cacheTag } from 'next/cache'
import { and, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db'
import { entries } from '@/db/schema'
import type { EntrySummary } from '@/lib/entries/types'
import { renderMarkdown } from '@/lib/markdown/render'
import { COLLECTIONS, isCollectionName, type CollectionName, type EntryData } from '@/lib/schemas/collections'
import { navFor, type NavItem, type Section } from '@/lib/sections'
import { publicEntryWhere } from '@/lib/visibility'
import { hiddenPageKeys } from '@/lib/pages'

// Truy vấn PUBLIC dùng chung (có cache). Mọi hàm ở đây chỉ dùng publicEntryWhere().

/** Slug công khai của một collection (để chỉ tạo link tới entry công khai). */
export async function publicSlugs(c: CollectionName): Promise<string[]> {
  'use cache'
  cacheTag('entries', `entries:${c}`)
  const rows = await db
    .select({ slug: entries.slug })
    .from(entries)
    .where(and(eq(entries.collection, c), publicEntryWhere()))
  return rows.map((r) => r.slug)
}

/** Mọi tag công khai kèm số entry, nhiều nhất trước. */
export async function publicTags(): Promise<{ tag: string; count: number }[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ tag: sql<string>`t.tag`, count: sql<number>`count(*)::int` })
    .from(sql`${entries}, unnest(${entries.tags}) as t(tag)`)
    .where(publicEntryWhere())
    .groupBy(sql`t.tag`)
    .orderBy(sql`count(*) desc`, sql`t.tag`)
  return rows
}

/** Entry công khai (mọi collection) có tag này. */
export async function publicByTag(tag: string): Promise<EntrySummary[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({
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
    })
    .from(entries)
    .where(and(publicEntryWhere(), sql`${tag} = any(${entries.tags})`))
    .orderBy(sql`${entries.date} desc nulls last`, entries.title)
  const out: EntrySummary[] = []
  for (const r of rows) {
    const c = r.collection as CollectionName
    const parsed = COLLECTIONS[c]?.schema.safeParse(r.data)
    if (parsed?.success)
      out.push({
        ...r,
        collection: c,
        data: parsed.data as EntryData<CollectionName>,
      })
  }
  return out
}

/** Render Markdown cho trang public: [[wiki-link]] chỉ thành link nếu concept đó công khai. */
export async function renderPublicMarkdown(body: string): Promise<string> {
  'use cache'
  cacheTag('entries', 'entries:concepts')
  return renderMarkdown(body, { wikiAllowed: await publicSlugs('concepts') })
}

/** Entry công khai mới cập nhật nhất (mọi collection), cho trang chủ. */
export async function publicRecent(limit = 6): Promise<
  {
    collection: CollectionName
    slug: string
    title: string
    date: string | null
  }[]
> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({
      collection: entries.collection,
      slug: entries.slug,
      title: entries.title,
      date: entries.date,
    })
    .from(entries)
    .where(publicEntryWhere())
    .orderBy(sql`${entries.updatedAt} desc`, entries.title)
    .limit(limit)
  return rows.map((r) => ({
    ...r,
    collection: r.collection as CollectionName,
  }))
}

/** Số entry công khai theo collection (chỉ các collection có ít nhất 1 mục). */
export async function publicCounts(): Promise<Partial<Record<CollectionName, number>>> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ c: entries.collection, n: sql<number>`count(*)::int` })
    .from(entries)
    .where(publicEntryWhere())
    .groupBy(entries.collection)
  return Object.fromEntries(rows.map((r) => [r.c, r.n]))
}

export type GraphEntry = {
  collection: CollectionName
  slug: string
  title: string
  tags: string[]
}

/** Entry công khai kèm tag, cho đồ thị 3D ở trang chủ (chỉ public, có cache). */
export async function publicGraph(limit = 90): Promise<GraphEntry[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({
      collection: entries.collection,
      slug: entries.slug,
      title: entries.title,
      tags: entries.tags,
    })
    .from(entries)
    .where(publicEntryWhere())
    .orderBy(sql`${entries.updatedAt} desc`, entries.title)
    .limit(limit)
  return rows.map((r) => ({
    ...r,
    collection: r.collection as CollectionName,
  }))
}

export type EntryLink = {
  collection: CollectionName
  slug: string
  title: string
}

/** Tiêu đề công khai của các slug trong một collection (giữ đúng thứ tự, bỏ slug không công khai). */
export async function publicTitles(c: CollectionName, slugs: string[]): Promise<EntryLink[]> {
  'use cache'
  cacheTag('entries', `entries:${c}`)
  if (slugs.length === 0) return []
  const rows = await db
    .select({ slug: entries.slug, title: entries.title })
    .from(entries)
    .where(and(eq(entries.collection, c), publicEntryWhere(), inArray(entries.slug, slugs)))
  const bySlug = new Map(rows.map((r) => [r.slug, r.title]))
  return slugs.flatMap((slug) => (bySlug.has(slug) ? [{ collection: c, slug, title: bySlug.get(slug)! }] : []))
}

/**
 * Backlinks của một concept: entry CÔNG KHAI (mọi collection) nhắc tới concept này qua
 * `related` (concept khác), `topics` (papers), `tags`, hoặc wiki-link [[slug]] / [[slug|nhãn]] trong thân bài.
 */
export async function publicBacklinks(slug: string): Promise<EntryLink[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title })
    .from(entries)
    .where(and(publicEntryWhere(), backlinkWhere(slug)))
    .orderBy(entries.collection, entries.title)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}

/** Điều kiện "entry này nhắc tới concept `slug`" (không kèm lọc quyền xem: người gọi tự thêm). */
export function backlinkWhere(slug: string) {
  // [[slug]] hoặc [[slug|nhãn]]: LIKE lọc nhanh, regex xác nhận đúng ranh giới slug.
  const likeEsc = slug.replace(/[\\%_]/g, (ch) => '\\' + ch)
  const reEsc = slug.replace(/[.*+?^$(){}|[\]\\]/g, (ch) => '\\' + ch)
  const wikiLike = '%[[' + likeEsc + '%'
  const wikiRe = '\\[\\[' + reEsc + '(\\||\\]\\])'
  return sql`not (${entries.collection} = 'concepts' and ${entries.slug} = ${slug}) and (
    jsonb_exists(coalesce(${entries.data}->'related', '[]'::jsonb), ${slug})
    or jsonb_exists(coalesce(${entries.data}->'topics', '[]'::jsonb), ${slug})
    or ${slug} = any(${entries.tags})
    or (${entries.body} like ${wikiLike} and ${entries.body} ~ ${wikiRe})
  )`
}

export type LinkedEntry = EntryLink & { progress?: number }

/**
 * (Public) Entry gắn với từng node roadmap: learning qua `roadmapNode`, các collection khác qua tag
 * trùng id node (vd paper có tag "transformers"). Trả về map id node → danh sách entry.
 */
export async function publicRoadmapLinks(nodeIds: string[]): Promise<Record<string, LinkedEntry[]>> {
  'use cache'
  cacheTag('entries', 'roadmap')
  if (nodeIds.length === 0) return {}
  const ids = sql.join(
    nodeIds.map((id) => sql`${id}`),
    sql`, `,
  )
  const rows = await db
    .select({
      collection: entries.collection,
      slug: entries.slug,
      title: entries.title,
      tags: entries.tags,
      data: entries.data,
    })
    .from(entries)
    .where(and(publicEntryWhere(), sql`(${entries.data}->>'roadmapNode' in (${ids}) or ${entries.tags} && array[${ids}]::text[])`))
    .orderBy(entries.collection, entries.title)
  const out: Record<string, LinkedEntry[]> = {}
  for (const r of rows) {
    const d = (r.data ?? {}) as { roadmapNode?: string; progress?: number }
    const nodes = new Set(r.tags.filter((t) => nodeIds.includes(t)))
    if (d.roadmapNode && nodeIds.includes(d.roadmapNode)) nodes.add(d.roadmapNode)
    for (const n of nodes) {
      ;(out[n] ??= []).push({
        collection: r.collection as CollectionName,
        slug: r.slug,
        title: r.title,
        ...(r.collection === 'learning' && typeof d.progress === 'number' ? { progress: d.progress } : {}),
      })
    }
  }
  return out
}

// /year gom theo cột date. Papers bị loại: date của paper là NĂM XUẤT BẢN, không phải năm đọc,
// nên đưa vào sẽ tạo trang "Stephanos 2017" sai sự thật.
const yearWhere = () => and(publicEntryWhere(), sql`${entries.date} is not null`, sql`${entries.collection} <> 'papers'`)

/** (Public) Các năm có ít nhất một entry công khai có ngày, mới nhất trước. */
export async function publicYears(): Promise<number[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .selectDistinct({ y: sql<number>`extract(year from ${entries.date})::int` })
    .from(entries)
    .where(yearWhere())
  return rows.map((r) => r.y).sort((a, b) => b - a)
}

/** (Public) Mọi entry công khai có ngày rơi vào năm này, cũ nhất trước. */
export async function publicByYear(year: number): Promise<EntrySummary[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({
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
    })
    .from(entries)
    .where(and(yearWhere(), sql`${entries.date} >= ${`${year}-01-01`} and ${entries.date} < ${`${year + 1}-01-01`}`))
    .orderBy(sql`${entries.date} asc`, entries.title)
  const out: EntrySummary[] = []
  for (const r of rows) {
    const c = r.collection as CollectionName
    const parsed = COLLECTIONS[c]?.schema.safeParse(r.data)
    if (parsed?.success)
      out.push({
        ...r,
        collection: c,
        data: parsed.data as EntryData<CollectionName>,
      })
  }
  return out
}

/** (Public) Mọi entry công khai kèm thời điểm sửa, cho sitemap. */
export async function publicSitemapEntries(): Promise<{ collection: CollectionName; slug: string; updatedAt: Date }[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, updatedAt: entries.updatedAt })
    .from(entries)
    .where(publicEntryWhere())
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}

/** Menu công khai, bỏ các collection chưa có mục công khai nào (khách bấm vào chỉ thấy trang trống). */
export async function publicNav(): Promise<Record<Section, NavItem[]>> {
  const [counts, hidden] = await Promise.all([publicCounts(), hiddenPageKeys()])
  const nav = navFor('public')
  // Bỏ trang bị ẩn ở /admin/pages và collection chưa có mục công khai nào.
  const empty = (href: string) => {
    const c = href.slice(1)
    return hidden.includes(c) || (isCollectionName(c) && !counts[c])
  }
  return {
    work: nav.work.filter((i) => !empty(i.href)),
    life: nav.life.filter((i) => !empty(i.href)),
    about: nav.about.filter((i) => !empty(i.href)),
  }
}
