'use server'

import { and, eq } from 'drizzle-orm'
import { updateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import type { Route } from 'next'
import { parse } from 'yaml'
import { z } from 'zod'
import { db } from '@/db'
import { files, habitLogs, hiddenPages, profile, roadmapNodes } from '@/db/schema'
import { fieldSpecs, fromFormValue } from '@/lib/admin/fields'
import { syncFromStorage, type SyncReport } from '@/lib/admin/sync'
import { isPageKey } from '@/lib/pages'
import { requireOwner } from '@/lib/auth/server'
import { deleteEntry, saveEntry } from '@/lib/entries/write'
import { renderMarkdown } from '@/lib/markdown/render'
import { COLLECTIONS, isCollectionName, type CollectionName } from '@/lib/schemas/collections'
import { profileSchema } from '@/lib/schemas/profile'
import { slugify } from '@/lib/slug'
import { fileStore, type Bucket } from '@/lib/storage'
import { getEntryById } from '@/lib/visibility'

// MỌI action ở đây bắt đầu bằng requireOwner(): kiểm tra ở server, không dựa vào việc ẩn giao diện.

export type FormState = { error?: string; issues?: string[] } | undefined

function describeError(e: unknown): FormState {
  if (e instanceof z.ZodError) {
    return { error: 'Invalid data', issues: e.issues.map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`) }
  }
  return { error: e instanceof Error ? e.message : String(e) }
}

/** Xóa cache public liên quan tới một collection (đọc-ngay-sau-ghi). */
function invalidate(c: CollectionName) {
  updateTag('entries')
  updateTag(`entries:${c}`)
}

function collectionFrom(form: FormData): CollectionName {
  const c = String(form.get('collection') ?? '')
  if (!isCollectionName(c)) throw new Error('Invalid collection')
  return c
}

export async function saveEntryAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireOwner()
  let target: string
  try {
    const collection = collectionFrom(form)
    const id = String(form.get('id') ?? '') || undefined
    const fm: Record<string, unknown> = {
      title: String(form.get('title') ?? '').trim(),
      tags: String(form.get('tags') ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      private: form.get('private') === 'on',
      draft: form.get('draft') === 'on',
    }
    const slug = String(form.get('slug') ?? '').trim()
    if (slug) fm.slug = slug
    for (const spec of fieldSpecs(COLLECTIONS[collection].schema)) {
      const v = fromFormValue(spec, form.get(`d.${spec.name}`))
      if (v !== undefined) fm[spec.name] = v
    }
    const body = String(form.get('body') ?? '').replace(/\r\n/g, '\n')
    const saved = await saveEntry({ collection, frontmatter: fm, body, id })
    invalidate(collection)
    target = form.get('returnTo') === 'me' ? `/me/${collection}/${saved.slug}` : `/admin/${collection}/${saved.id}?saved=1`
  } catch (e) {
    return describeError(e)
  }
  redirect(target as Route)
}

export async function deleteEntryAction(form: FormData): Promise<void> {
  await requireOwner()
  const collection = collectionFrom(form)
  const id = z.uuid().parse(form.get('id'))
  await deleteEntry(id)
  invalidate(collection)
  redirect((form.get('returnTo') === 'me' ? `/me/${collection}` : `/admin/${collection}`) as Route)
}

/** Bật/tắt riêng tư hoặc nháp ngay trên danh sách admin: ghi lại cả file .md qua saveEntry. */
export async function setVisibilityAction(id: string, field: 'private' | 'draft', value: boolean): Promise<FormState> {
  const owner = await requireOwner()
  try {
    const e = await getEntryById(z.uuid().parse(id), owner)
    if (!e) throw new Error('Entry does not exist')
    const f = z.enum(['private', 'draft']).parse(field)
    await saveEntry({
      collection: e.collection,
      id: e.id,
      frontmatter: {
        ...(e.data as Record<string, unknown>),
        title: e.title,
        slug: e.slug,
        tags: e.tags,
        private: e.private,
        draft: e.draft,
        [f]: value === true,
      },
      body: e.body,
    })
    invalidate(e.collection)
    return undefined
  } catch (err) {
    return describeError(err)
  }
}

/** Ẩn / hiện một trang public cho khách (/admin/pages). Xóa cache trang và mọi danh sách public. */
export async function setPageHiddenAction(page: string, hidden: boolean): Promise<FormState> {
  await requireOwner()
  try {
    if (!isPageKey(page)) throw new Error('Invalid page')
    if (hidden) await db.insert(hiddenPages).values({ page }).onConflictDoNothing()
    else await db.delete(hiddenPages).where(eq(hiddenPages.page, page))
    updateTag('pages')
    updateTag('entries')
    return undefined
  } catch (e) {
    return describeError(e)
  }
}

export async function previewAction(body: string): Promise<string> {
  await requireOwner()
  return renderMarkdown(body)
}

export async function syncAction(): Promise<SyncReport> {
  await requireOwner()
  const report = await syncFromStorage()
  updateTag('entries')
  for (const c of Object.keys(COLLECTIONS)) updateTag(`entries:${c}`)
  return report
}

export async function saveProfileAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireOwner()
  try {
    const data = profileSchema.parse(parse(String(form.get('yaml') ?? '')))
    await db
      .insert(profile)
      .values({ id: 1, data })
      .onConflictDoUpdate({ target: profile.id, set: { data, updatedAt: new Date() } })
    updateTag('profile')
    return { error: undefined, issues: ['Saved.'] }
  } catch (e) {
    return describeError(e)
  }
}

type NodeIn = { id: string; title: string; status?: 'todo' | 'learning' | 'done'; children?: NodeIn[] }
const nodeSchema: z.ZodType<NodeIn> = z.lazy(() =>
  z.strictObject({
    id: z.string().regex(/^[a-z0-9-]+$/, 'id may only contain a-z, 0-9 and -'),
    title: z.string().min(1),
    status: z.enum(['todo', 'learning', 'done']).optional(),
    children: z.array(nodeSchema).optional(),
  }),
)

export async function saveRoadmapAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireOwner()
  try {
    const tree = z.array(nodeSchema).parse(parse(String(form.get('yaml') ?? '')) ?? [])
    const rows: (typeof roadmapNodes.$inferInsert)[] = []
    const seen = new Set<string>()
    const walk = (nodes: NodeIn[], parentId: string | null) =>
      nodes.forEach((n, i) => {
        if (seen.has(n.id)) throw new Error(`Duplicate id: ${n.id}`)
        seen.add(n.id)
        rows.push({ id: n.id, title: n.title, status: n.status ?? 'todo', parentId, position: i })
        walk(n.children ?? [], n.id)
      })
    walk(tree, null)
    // Thay toàn bộ cây trong một transaction; cha luôn đứng trước con trong `rows`.
    await db.transaction(async (tx) => {
      await tx.delete(roadmapNodes)
      for (const r of rows) await tx.insert(roadmapNodes).values(r)
    })
    updateTag('roadmap')
    return { issues: ['Saved.'] }
  } catch (e) {
    return describeError(e)
  }
}

export async function toggleHabitAction(date: string, habitSlug: string, done: boolean): Promise<void> {
  await requireOwner()
  const d = z.iso.date().parse(date)
  const s = z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .parse(habitSlug)
  if (done) await db.insert(habitLogs).values({ date: d, habitSlug: s }).onConflictDoNothing()
  else await db.delete(habitLogs).where(and(eq(habitLogs.date, d), eq(habitLogs.habitSlug, s)))
  updateTag('habits')
}

// ── Upload file ──────────────────────────────────────────────────────────────

const MAX_UPLOAD = 50 * 1024 * 1024
const ALLOWED_MIME = /^(image\/(png|jpeg|webp|gif|avif|svg\+xml)|application\/pdf)$/
const bucketSchema = z.enum(['public', 'private'])

// "2026-12-04, 09:30:15" (en-CA cho ngày dạng yyyy-mm-dd, h23 cho giờ 00-23).
const UPLOAD_STAMP = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

export async function createUploadAction(input: {
  bucket: Bucket
  folder: string
  filename: string
  mime: string
  size: number
}): Promise<{ url: string; headers: Record<string, string>; path: string }> {
  await requireOwner()
  const bucket = bucketSchema.parse(input.bucket)
  const folder = z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .parse(input.folder)
  if (!ALLOWED_MIME.test(input.mime)) throw new Error('Only images (png, jpg, webp, gif, avif, svg) or PDF are accepted')
  if (!(input.size > 0 && input.size <= MAX_UPLOAD)) throw new Error('File must be smaller than 50 MB')
  // Đặt tên kiểu yyyy-mm-dd-hhmmss-ten-file.ext (giờ Việt Nam): tải lên cùng một file nhiều lần không ghi đè nhau.
  const dot = input.filename.lastIndexOf('.')
  const ext =
    dot > 0
      ? input.filename
          .slice(dot + 1)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '')
      : ''
  const base = slugify(dot > 0 ? input.filename.slice(0, dot) : input.filename) || 'file'
  const stamp = UPLOAD_STAMP.format(new Date()).replace(', ', '-').replaceAll(':', '')
  const name = (n: number) => `${folder}/${stamp}-${base}${n > 1 ? `-${n}` : ''}${ext ? `.${ext}` : ''}`
  // Hiếm khi trùng cả giây: thêm -2, -3... cho tới khi có tên chưa dùng.
  let n = 1
  while (n < 20 && (await fileStore().stat(bucket, name(n)))) n++
  const path = name(n)
  const { url, headers } = await fileStore().createUploadUrl(bucket, path)
  return { url, headers, path }
}

/** Ghi metadata file vừa tải lên. Trả URL cố định nếu file nằm ở bucket public (để dán vào entry). */
export async function confirmUploadAction(input: { bucket: Bucket; path: string; mime: string }): Promise<{ url: string | null }> {
  await requireOwner()
  const bucket = bucketSchema.parse(input.bucket)
  if (!ALLOWED_MIME.test(input.mime)) throw new Error('Invalid file type')
  const st = await fileStore().stat(bucket, input.path)
  if (!st) throw new Error('File not found in storage (did the upload fail?)')
  await db
    .insert(files)
    .values({ bucket, path: input.path, mime: input.mime, size: st.size })
    .onConflictDoUpdate({ target: [files.bucket, files.path], set: { mime: input.mime, size: st.size } })
  return { url: bucket === 'public' ? await fileStore().url('public', input.path) : null }
}

export async function deleteFileAction(form: FormData): Promise<void> {
  await requireOwner()
  const id = z.uuid().parse(form.get('id'))
  const [row] = await db.delete(files).where(eq(files.id, id)).returning()
  if (row) await fileStore().remove(row.bucket, row.path)
  redirect('/admin/files' as Route)
}
