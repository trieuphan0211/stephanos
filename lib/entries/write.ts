import 'server-only'
import { and, eq, ne } from 'drizzle-orm'
import { db } from '@/db'
import { entries } from '@/db/schema'
import type { CollectionName } from '@/lib/schemas/collections'
import { bodyPathOf, bodyStore } from '@/lib/storage'
import { parseMarkdownFile, stringifyMarkdownFile } from './markdown-file'
import { validateFrontmatter } from './validate'

// Tầng GHI duy nhất cho entries: seed, admin (GĐ3) và đồng bộ storage đều đi qua đây.
// Thứ tự: validate → ghi file .md vào storage (nguồn gốc) → cập nhật DB (bản cache).
// KHÔNG gọi revalidateTag ở đây; nơi gọi (Server Action) tự làm, vì script seed chạy ngoài Next.

export type SaveResult = { id: string; slug: string }

/**
 * Tạo hoặc cập nhật entry từ frontmatter + thân bài.
 * - `id` có → cập nhật entry đó (đổi slug thì file cũ bị xóa).
 * - `id` không có → upsert theo (collection, slug).
 */
export async function saveEntry(input: {
  collection: CollectionName
  frontmatter: Record<string, unknown>
  body: string
  id?: string
}): Promise<SaveResult> {
  const v = validateFrontmatter(input.collection, input.frontmatter)
  const { slug } = v.common
  const bodyPath = bodyPathOf(input.collection, slug)

  const existing = input.id
    ? await db.query.entries.findFirst({ where: eq(entries.id, input.id), columns: { id: true, bodyPath: true } })
    : undefined
  if (input.id && !existing) throw new Error('Entry does not exist')

  // Không cho trùng slug với entry KHÁC trong cùng collection.
  const clash = await db.query.entries.findFirst({
    where: and(
      eq(entries.collection, input.collection),
      eq(entries.slug, slug),
      input.id ? ne(entries.id, input.id) : undefined,
    ),
    columns: { id: true },
  })
  if (input.id && clash) throw new Error(`Slug "${slug}" is already used in ${input.collection}`)

  // Frontmatter lưu vào file: trường chung trước, rồi data (thứ tự dễ đọc khi mở file).
  const { slug: _s, ...commonRest } = v.common
  const text = stringifyMarkdownFile({ ...commonRest, slug, ...v.data }, input.body)
  const { etag } = await bodyStore().write(bodyPath, text)

  const values = {
    collection: input.collection,
    slug,
    title: v.common.title,
    tags: v.common.tags,
    private: v.common.private,
    draft: v.common.draft,
    date: v.date,
    data: v.data,
    body: input.body.trimEnd(),
    bodyPath,
    bodyEtag: etag,
  }

  let id: string
  if (existing) {
    await db.update(entries).set(values).where(eq(entries.id, existing.id))
    id = existing.id
    if (existing.bodyPath && existing.bodyPath !== bodyPath) await bodyStore().remove(existing.bodyPath)
  } else {
    const [row] = await db
      .insert(entries)
      .values(values)
      .onConflictDoUpdate({ target: [entries.collection, entries.slug], set: values })
      .returning({ id: entries.id })
    id = row!.id
  }
  return { id, slug }
}

/** Nạp entry từ nội dung một file .md (dùng cho seed và đồng bộ từ storage). */
export async function saveEntryFromFile(collection: CollectionName, text: string, id?: string) {
  const { frontmatter, body } = parseMarkdownFile(text)
  return saveEntry({ collection, frontmatter, body, id })
}

export async function deleteEntry(id: string): Promise<void> {
  const [row] = await db.delete(entries).where(eq(entries.id, id)).returning({ bodyPath: entries.bodyPath })
  if (row?.bodyPath) await bodyStore().remove(row.bodyPath)
}
