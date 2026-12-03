import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EntryList, type ListFlag } from '@/components/EntryList'
import { PlusIcon } from 'lucide-react'
import { AdminHead } from '@/components/admin/AdminHead'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/ui/button'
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
      <AdminHead
        title={meta.label}
        badges={
          <>
            {meta.alwaysPrivate && <Badge tone="private">luôn riêng tư</Badge>}
            {sectionOff && <Badge tone="draft">khu vực đang tắt</Badge>}
          </>
        }
        actions={
          <Button asChild className="h-10 px-4">
            <Link href={`/admin/${collection}/new` as Route}>
              <PlusIcon aria-hidden="true" />
              Tạo mục mới
            </Link>
          </Button>
        }
      />
      {items.length === 0 ? (
        <div className="grid justify-items-start gap-2 rounded-xl border border-dashed border-border p-8">
          <p className="text-foreground">Chưa có mục nào.</p>
          <p className="text-sm text-muted-foreground">Bấm “Tạo mục mới” để viết mục đầu tiên.</p>
        </div>
      ) : (
        <EntryList items={items} facets={facetDefs(collection, items)} />
      )}
    </>
  )
}
