import type { Metadata } from 'next'
import { desc } from 'drizzle-orm'
import { db } from '@/db'
import { files } from '@/db/schema'
import { deleteFileAction } from '@/app/admin/actions'
import { Trash2Icon } from 'lucide-react'
import { AdminHead } from '@/components/admin/AdminHead'
import { UploadForm } from '@/components/admin/UploadForm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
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
      <AdminHead title="File" description="Ảnh và PDF dùng trong bài viết. File private chỉ mở qua link có hạn cho chủ sổ tay." />
      <UploadForm folders={['misc', 'cv', ...COLLECTION_NAMES]} />
      <h2 className="mt-12 mb-4 text-xl tracking-tight">Đã tải lên</h2>
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">Chưa có file nào.</p>
      ) : (
        <Card className="py-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">File</TableHead>
                <TableHead>Bucket</TableHead>
                <TableHead className="text-right">Dung lượng</TableHead>
                <TableHead>Đường dẫn để dán</TableHead>
                <TableHead className="pr-4">
                  <span className="sr-only">Thao tác</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((f) => (
                <TableRow key={f.id}>
                  <TableCell className="pl-4">
                    <a href={f.href} target="_blank" rel="noopener">
                      {f.path}
                    </a>
                  </TableCell>
                  <TableCell>{f.bucket === 'private' ? <Badge tone="private">riêng tư</Badge> : <Badge>công khai</Badge>}</TableCell>
                  <TableCell className="text-right tabular-nums">{(f.size / 1024).toFixed(0)} KB</TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">{f.href}</code>
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <form action={deleteFileAction}>
                      <input type="hidden" name="id" value={f.id} />
                      <Button type="submit" variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                        <Trash2Icon aria-hidden="true" />
                        Xóa
                      </Button>
                    </form>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}
