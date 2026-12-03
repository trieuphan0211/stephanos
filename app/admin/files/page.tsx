import type { Metadata } from 'next'
import { desc } from 'drizzle-orm'
import { db } from '@/db'
import { files } from '@/db/schema'
import { deleteFileAction } from '@/app/admin/actions'
import { UploadForm } from '@/components/admin/UploadForm'
import { Badge } from '@/components/Badge'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'
import { fileStore } from '@/lib/storage'

export const metadata: Metadata = { title: 'File' }

export default async function AdminFiles() {
  await requireOwner()
  const rows = await db.select().from(files).orderBy(desc(files.createdAt))
  // File public: URL cố định (dán vào Markdown). File private: qua /api/files/<id> (kiểm tra owner rồi mới cấp link có hạn).
  const items = await Promise.all(
    rows.map(async (f) => ({
      ...f,
      href: f.bucket === 'public' ? await fileStore().url('public', f.path) : `/api/files/${f.id}`,
    })),
  )
  return (
    <>
      <h1 className="mb-lg">File</h1>
      <UploadForm folders={['misc', 'cv', ...COLLECTION_NAMES]} />
      <h2 className="mt-2xl mb-md">Đã tải lên</h2>
      {items.length === 0 ? (
        <p>Chưa có file nào.</p>
      ) : (
        <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col">Bucket</th>
              <th scope="col">Dung lượng</th>
              <th scope="col">Đường dẫn để dán</th>
              <th scope="col">
                <span className="visually-hidden">Thao tác</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((f) => (
              <tr key={f.id}>
                <td>
                  <a href={f.href} target="_blank" rel="noopener">
                    {f.path}
                  </a>
                </td>
                <td>{f.bucket === 'private' ? <Badge tone="private">riêng tư</Badge> : <Badge>công khai</Badge>}</td>
                <td>{(f.size / 1024).toFixed(0)} KB</td>
                <td>
                  <code>{f.href}</code>
                </td>
                <td>
                  <form action={deleteFileAction}>
                    <input type="hidden" name="id" value={f.id} />
                    <button type="submit" className="danger">
                      Xóa
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </>
  )
}
