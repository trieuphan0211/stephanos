import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryList } from '@/components/EntryList'
import { requireOwner } from '@/lib/auth/server'
import { facetDefs, toListItem } from '@/lib/list-items'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

export async function generateMetadata({ params }: PageProps<'/admin/[collection]'>): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionName(collection) ? COLLECTIONS[collection].label : 'Không tìm thấy' }
}

export default async function AdminCollection({ params }: PageProps<'/admin/[collection]'>) {
  const owner = await requireOwner()
  const { collection } = await params
  if (!isCollectionName(collection)) notFound()
  // Dùng lại EntryList của trang public, kèm cờ trạng thái chỉ owner thấy.
  const items = (await getVisible(collection, owner)).map((e) => ({
    ...toListItem(e, `/admin/${collection}/${e.id}`),
    flag:
      [
        e.private || COLLECTIONS[collection].alwaysPrivate ? '🔒' : '',
        e.draft ? 'Nháp' : '',
        !isCollectionPublic(collection) && !COLLECTIONS[collection].alwaysPrivate ? '(khu vực đang tắt)' : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined,
  }))
  return (
    <>
      <h1>
        {COLLECTIONS[collection].label}
        {COLLECTIONS[collection].alwaysPrivate && ' 🔒'}
      </h1>
      <p>
        <Link href={`/admin/${collection}/new` as Route}>+ Tạo mới</Link>
      </p>
      {items.length === 0 ? <p>Chưa có mục nào.</p> : <EntryList items={items} facets={facetDefs(collection, items)} />}
    </>
  )
}
