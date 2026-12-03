import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryList, type ListFlag } from '@/components/EntryList'
import { Badge } from '@/components/Badge'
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
  const meta = COLLECTIONS[collection]
  const sectionOff = !isCollectionPublic(collection) && !meta.alwaysPrivate
  // Dùng lại EntryList của trang public, kèm nhãn trạng thái chỉ owner thấy.
  const items = (await getVisible(collection, owner)).map((e) => {
    const flags: ListFlag[] = []
    if (e.private && !meta.alwaysPrivate) flags.push('private')
    if (e.draft) flags.push('draft')
    return { ...toListItem(e, `/admin/${collection}/${e.id}`), flags }
  })
  return (
    <>
      <div className="mb-xl flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-wrap items-center gap-sm">
          <h1>{meta.label}</h1>
          {meta.alwaysPrivate && <Badge tone="private">luôn riêng tư</Badge>}
          {sectionOff && <Badge tone="draft">khu vực đang tắt</Badge>}
        </div>
        <Link href={`/admin/${collection}/new` as Route} className="btn min-h-10">
          Tạo mục mới
        </Link>
      </div>
      {items.length === 0 ? (
        <p>Chưa có mục nào. Bấm “Tạo mục mới” để viết mục đầu tiên.</p>
      ) : (
        <EntryList items={items} facets={facetDefs(collection, items)} />
      )}
    </>
  )
}
