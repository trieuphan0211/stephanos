import 'server-only'
import { db } from '@/db'
import { entries } from '@/db/schema'
import { saveEntryFromFile } from '@/lib/entries/write'
import { isCollectionName } from '@/lib/schemas/collections'
import { bodyPathOf, bodyStore } from '@/lib/storage'

export type SyncReport = { updated: string[]; created: string[]; missing: string[]; errors: string[] }

/**
 * Đồng bộ storage → DB: file .md bị sửa trực tiếp (etag khác) thì nạp lại; file mới thì tạo entry.
 * Entry có trong DB mà mất file → chỉ BÁO CÁO, không tự xóa (an toàn).
 */
export async function syncFromStorage(): Promise<SyncReport> {
  const report: SyncReport = { updated: [], created: [], missing: [], errors: [] }
  const store = bodyStore()
  const files = await store.list()
  const rows = await db
    .select({ id: entries.id, collection: entries.collection, bodyPath: entries.bodyPath, bodyEtag: entries.bodyEtag })
    .from(entries)
  const byPath = new Map(rows.map((r) => [r.bodyPath, r]))

  for (const f of files) {
    const collection = f.path.split('/')[0] ?? ''
    if (!isCollectionName(collection)) {
      report.errors.push(`${f.path}: thư mục không phải collection`)
      continue
    }
    const row = byPath.get(f.path)
    if (row && row.bodyEtag === f.etag) continue
    try {
      const file = await store.read(f.path)
      if (!file) continue
      const { slug } = await saveEntryFromFile(collection, file.text, row?.id)
      // File mới mà slug trong frontmatter khác tên file: saveEntry đã ghi ra đúng đường dẫn,
      // xóa file gốc để lần đồng bộ sau không nạp lại.
      if (!row && bodyPathOf(collection, slug) !== f.path) await store.remove(f.path)
      ;(row ? report.updated : report.created).push(f.path)
    } catch (e) {
      report.errors.push(`${f.path}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  const present = new Set(files.map((f) => f.path))
  for (const r of rows) if (r.bodyPath && !present.has(r.bodyPath)) report.missing.push(r.bodyPath)
  return report
}
