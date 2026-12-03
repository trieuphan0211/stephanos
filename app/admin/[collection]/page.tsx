import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getVisible, isEntryPublic } from '@/lib/visibility'

export async function generateMetadata({ params }: PageProps<'/admin/[collection]'>): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionName(collection) ? COLLECTIONS[collection].label : 'Không tìm thấy' }
}

export default async function AdminCollection({ params }: PageProps<'/admin/[collection]'>) {
  const owner = await requireOwner()
  const { collection } = await params
  if (!isCollectionName(collection)) notFound()
  const list = await getVisible(collection, owner)
  return (
    <>
      <h1>
        {COLLECTIONS[collection].label}
        {COLLECTIONS[collection].alwaysPrivate && ' 🔒'}
      </h1>
      <p>
        <Link href={`/admin/${collection}/new` as Route}>+ Tạo mới</Link>
      </p>
      {list.length === 0 ? (
        <p>Chưa có mục nào.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th scope="col">Tiêu đề</th>
              <th scope="col">Ngày</th>
              <th scope="col">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {list.map((e) => (
              <tr key={e.id}>
                <td>
                  <Link href={`/admin/${collection}/${e.id}` as Route}>{e.title}</Link>
                </td>
                <td>{e.date ?? '—'}</td>
                <td>
                  {isEntryPublic(e) ? 'Công khai' : [e.private || COLLECTIONS[collection].alwaysPrivate ? '🔒 Private' : '', e.draft ? 'Nháp' : ''].filter(Boolean).join(' · ') || 'Ẩn (khu vực tắt)'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
