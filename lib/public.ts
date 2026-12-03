import 'server-only'
import { cacheTag } from 'next/cache'
import { and, eq, sql } from 'drizzle-orm'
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
