import 'server-only'
import { and, desc, eq, inArray } from 'drizzle-orm'
import { db } from '@/db'
import { entries } from '@/db/schema'
import type { OwnerSession } from '@/lib/auth/owner'
import { renderMarkdown } from '@/lib/markdown/render'
import { ME } from '@/lib/me-nav'
import { backlinkWhere, type EntryLink } from '@/lib/public'
import type { CollectionName } from '@/lib/schemas/collections'

// Truy vấn cho SỔ TAY RIÊNG (/me): thấy MỌI entry, kể cả private và nháp.
// Quy tắc (giống lib/visibility.ts): KHÔNG BAO GIỜ 'use cache', mọi hàm bắt buộc nhận OwnerSession.
// Link trong nội dung trỏ về /me/... để đọc tiếp vẫn ở trong sổ tay riêng.

/** Mọi slug của một collection (cho bảng "Thông tin": tham chiếu chéo). */
export async function ownerSlugs(c: CollectionName, _owner: OwnerSession): Promise<string[]> {
  const rows = await db.select({ slug: entries.slug }).from(entries).where(eq(entries.collection, c))
  return rows.map((r) => r.slug)
}

/** Tiêu đề theo slug, giữ thứ tự của `slugs`; slug không tồn tại bị bỏ. */
export async function ownerTitles(c: CollectionName, slugs: string[], _owner: OwnerSession): Promise<EntryLink[]> {
  if (slugs.length === 0) return []
  const rows = await db
    .select({ slug: entries.slug, title: entries.title })
    .from(entries)
    .where(and(eq(entries.collection, c), inArray(entries.slug, slugs)))
  const bySlug = new Map(rows.map((r) => [r.slug, r.title]))
  return slugs.flatMap((slug) => (bySlug.has(slug) ? [{ collection: c, slug, title: bySlug.get(slug)! }] : []))
}

/** Backlinks của concept, tính trên mọi entry (kể cả riêng tư). */
export async function ownerBacklinks(slug: string, _owner: OwnerSession): Promise<EntryLink[]> {
  const rows = await db
    .select({ collection: entries.collection, slug: entries.slug, title: entries.title })
    .from(entries)
    .where(backlinkWhere(slug))
    .orderBy(entries.collection, entries.title)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}

/** Markdown → HTML cho sổ tay riêng: wiki-link tới mọi concept, trỏ về /me/concepts/... */
export function renderOwnerMarkdown(body: string, _owner: OwnerSession): Promise<string> {
  return renderMarkdown(body, { linkBase: ME })
}

export type OwnerRecent = { id: string; collection: CollectionName; slug: string; title: string; private: boolean; draft: boolean; updatedAt: Date }

/** Mục vừa sửa gần nhất, mọi collection, kể cả riêng tư và nháp. */
export async function ownerRecent(limit: number, _owner: OwnerSession): Promise<OwnerRecent[]> {
  const rows = await db
    .select({
      id: entries.id,
      collection: entries.collection,
      slug: entries.slug,
      title: entries.title,
      private: entries.private,
      draft: entries.draft,
      updatedAt: entries.updatedAt,
    })
    .from(entries)
    .orderBy(desc(entries.updatedAt))
    .limit(limit)
  return rows.map((r) => ({ ...r, collection: r.collection as CollectionName }))
}
