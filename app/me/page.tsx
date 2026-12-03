import type { Route } from 'next'
import Link from 'next/link'
import { Badge } from '@/components/Badge'
import { PageHead } from '@/components/PageHead'
import { requireOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { ownerRecent } from '@/lib/owner'
import { COLLECTIONS } from '@/lib/schemas/collections'
import { isEntryPublic } from '@/lib/visibility'

// Trang đầu sổ tay riêng: các mục vừa viết hoặc sửa, mọi collection.

const DAY = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })

export default async function MeHome() {
  const owner = await requireOwner()
  const recent = await ownerRecent(20, owner)
  return (
    <>
      <PageHead title="Sổ tay của tôi" standfirst="Mọi ghi chép của bạn, kể cả phần riêng tư và bản nháp. Chỉ bạn thấy trang này." />
      <section aria-labelledby="recent">
        <h2 id="recent" className="mb-4 text-2xl">
          Vừa cập nhật
        </h2>
        {recent.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">Chưa có mục nào.</p>
        ) : (
          <ul className="grid divide-y divide-border border-y border-border">
            {recent.map((r) => (
              <li key={`${r.collection}/${r.slug}`} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <Link href={`${ME}/${r.collection}/${r.slug}` as Route} className="inline-block py-1 text-foreground">
                    {r.title}
                  </Link>
                  {!isEntryPublic(r) && (r.draft ? <Badge tone="draft">nháp</Badge> : <Badge tone="private">riêng tư</Badge>)}
                </div>
                <span className="text-sm text-muted-foreground">
                  {COLLECTIONS[r.collection].label}, {DAY.format(r.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
