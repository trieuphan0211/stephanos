import 'server-only'
import { cacheTag } from 'next/cache'
import { and, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/db'
import { entries } from '@/db/schema'
import type { EntrySummary } from '@/lib/entries/types'
import { renderMarkdown } from '@/lib/markdown/render'
import { COLLECTIONS, type CollectionName, type EntryData } from '@/lib/schemas/collections'
import { publicEntryWhere } from '@/lib/visibility'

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
    if (parsed?.success) out.push({ ...r, collection: c, data: parsed.data as EntryData<CollectionName> })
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
export async function publicRecent(limit = 6): Promise<{ collection: CollectionName; slug: string; title: string; date: string | null }[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title, date: entries.date })
    .from(entries)
    .where(publicEntryWhere())
    .orderBy(sql`${entries.updatedAt} desc`, entries.title)
    .limit(limit)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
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

export type GraphEntry = { collection: CollectionName; slug: string; title: string; tags: string[] }

/** Entry công khai kèm tag, cho đồ thị 3D ở trang chủ (chỉ public, có cache). */
export async function publicGraph(limit = 90): Promise<GraphEntry[]> {
  'use cache'
  cacheTag('entries')
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title, tags: entries.tags })
    .from(entries)
    .where(publicEntryWhere())
    .orderBy(sql`${entries.updatedAt} desc`, entries.title)
    .limit(limit)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}

export type EntryLink = { collection: CollectionName; slug: string; title: string }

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
  // [[slug]] hoặc [[slug|nhãn]]: LIKE lọc nhanh, regex xác nhận đúng ranh giới slug.
  const likeEsc = slug.replace(/[\\%_]/g, (ch) => '\\' + ch)
  const reEsc = slug.replace(/[.*+?^$(){}|[\]\\]/g, (ch) => '\\' + ch)
  const wikiLike = '%[[' + likeEsc + '%'
  const wikiRe = '\\[\\[' + reEsc + '(\\||\\]\\])'
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title })
    .from(entries)
    .where(
      and(
        publicEntryWhere(),
        sql`not (${entries.collection} = 'concepts' and ${entries.slug} = ${slug})`,
        sql`(
          jsonb_exists(coalesce(${entries.data}->'related', '[]'::jsonb), ${slug})
          or jsonb_exists(coalesce(${entries.data}->'topics', '[]'::jsonb), ${slug})
          or ${slug} = any(${entries.tags})
          or (${entries.body} like ${wikiLike} and ${entries.body} ~ ${wikiRe})
        )`,
      ),
    )
    .orderBy(entries.collection, entries.title)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}
