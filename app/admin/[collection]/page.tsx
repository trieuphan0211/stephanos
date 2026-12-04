import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { BookOpenIcon, ExternalLinkIcon, PencilIcon, PlusIcon } from 'lucide-react'
import { AdminHead } from '@/components/admin/AdminHead'
import { VisibilityToggle } from '@/components/admin/VisibilityToggle'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { requireOwner } from '@/lib/auth/server'
import { entryHref } from '@/lib/entry-href'
import { ME } from '@/lib/me-nav'
import { isPageShown } from '@/lib/pages'
import { COLLECTIONS, isCollectionName } from '@/lib/schemas/collections'
import { getVisible, isCollectionPublic, isEntryPublic } from '@/lib/visibility'

// Quản trị một collection public: bảng các mục, bật/tắt Riêng tư / Nháp ngay trên dòng,
// cột "Khách thấy" cho biết mục có đang hiện trên trang public không.
// Collection luôn riêng tư không quản trị ở đây: chuyển sang sổ tay riêng.

export async function generateMetadata({ params }: PageProps<'/admin/[collection]'>): Promise<Metadata> {
  const { collection } = await params
  return { title: isCollectionName(collection) ? COLLECTIONS[collection].label : 'Không tìm thấy' }
}

const DAY = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })

// Papers lưu ngày là 1/1 của năm công bố: chỉ hiện năm.
const dateOf = (e: { collection: string; date: string | null; data: unknown }) =>
  e.collection === 'papers' ? String((e.data as { year?: number }).year ?? '') : e.date ? DAY.format(new Date(e.date)) : ''

export default async function AdminCollection({ params }: PageProps<'/admin/[collection]'>) {
  const owner = await requireOwner()
  const { collection: c } = await params
  if (!isCollectionName(c)) notFound()
  const meta = COLLECTIONS[c]
  if (meta.alwaysPrivate) redirect(`${ME}/${c}` as Route)
  const sectionOff = !isCollectionPublic(c)
  const [list, pageShown] = await Promise.all([getVisible(c, owner), isPageShown(c)])
  // Trang bị ẩn ở /admin/pages: không mục nào tới được khách.
  const visible = (e: Parameters<typeof isEntryPublic>[0]) => pageShown && isEntryPublic(e)
  const shown = list.filter(visible).length

  return (
    <>
      <AdminHead
        title={meta.label}
        description={sectionOff ? undefined : `${shown} trên ${list.length} mục đang hiện cho khách.`}
        badges={sectionOff ? <Badge tone="draft">khu vực đang tắt</Badge> : !pageShown ? <Badge tone="draft">trang đang ẩn</Badge> : undefined}
        actions={
          <Button asChild className="h-10 px-4">
            <Link href={`/admin/${c}/new` as Route}>
              <PlusIcon aria-hidden="true" />
              Tạo mục mới
            </Link>
          </Button>
        }
      />
      {list.length === 0 ? (
        <div className="grid justify-items-start gap-2 rounded-xl border border-dashed border-border p-8">
          <p className="text-foreground">Chưa có mục nào.</p>
          <p className="text-sm text-muted-foreground">Bấm “Tạo mục mới” để viết mục đầu tiên.</p>
        </div>
      ) : (
        <Card className="py-2">
          <Table>
            <TableCaption className="sr-only">Các mục trong {meta.label}</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Tiêu đề</TableHead>
                <TableHead className="hidden sm:table-cell">Ngày</TableHead>
                <TableHead className="text-center">Riêng tư</TableHead>
                <TableHead className="text-center">Nháp</TableHead>
                <TableHead className="hidden sm:table-cell">Khách thấy</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">Thao tác</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.map((e) => {
                const pub = visible(e)
                return (
                  <TableRow key={e.id}>
                    <TableHead scope="row" className="max-w-[28rem] min-w-40 pl-4 font-medium whitespace-normal text-foreground">
                      <Link href={`/admin/${c}/${e.id}` as Route} data-slot="table-link" className="text-foreground hover:text-brand">
                        {e.title}
                      </Link>
                    </TableHead>
                    <TableCell className="hidden text-muted-foreground tabular-nums sm:table-cell">{dateOf(e)}</TableCell>
                    <TableCell className="text-center">
                      <VisibilityToggle id={e.id} field="private" value={e.private} label={`${e.title}: riêng tư`} />
                    </TableCell>
                    <TableCell className="text-center">
                      <VisibilityToggle id={e.id} field="draft" value={e.draft} label={`${e.title}: nháp`} />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      {pub ? <Badge>có</Badge> : <span className="text-sm text-muted-foreground">không</span>}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        {pub && (
                          <Button asChild variant="ghost" size="icon" title="Xem như khách">
                            <Link href={entryHref(c, e.slug) as Route} aria-label={`Xem như khách: ${e.title}`}>
                              <ExternalLinkIcon aria-hidden="true" />
                            </Link>
                          </Button>
                        )}
                        <Button asChild variant="ghost" size="icon" title="Mở trong sổ tay">
                          <Link href={`${ME}/${c}/${e.slug}` as Route} aria-label={`Mở trong sổ tay: ${e.title}`}>
                            <BookOpenIcon aria-hidden="true" />
                          </Link>
                        </Button>
                        <Button asChild variant="ghost" size="icon" title="Sửa">
                          <Link href={`/admin/${c}/${e.id}` as Route} aria-label={`Sửa: ${e.title}`}>
                            <PencilIcon aria-hidden="true" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}
