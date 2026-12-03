import Link from 'next/link'
import type { Route } from 'next'
import { SyncButton } from '@/components/admin/SyncButton'
import { Badge } from '@/components/Badge'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, COLLECTION_NAMES } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { storageDriver } from '@/lib/storage'
import { countByCollection, isCollectionPublic } from '@/lib/visibility'

export default async function AdminHome() {
  const owner = await requireOwner()
  const counts = await countByCollection(owner)
  return (
    <>
      <h1 className="mb-xl">Tổng quan</h1>
      <div className="grid gap-2xl">
        {SECTIONS.map((section) => (
          <section key={section} aria-labelledby={`s-${section}`}>
            <h2 id={`s-${section}`} className="mb-sm">
              {SECTION_LABEL[section]}
            </h2>
            {/* Bảng số mục theo collection: tên, trạng thái hiển thị, số mục (kể cả private và nháp). */}
            <table>
              <thead>
                <tr>
                  <th scope="col">Collection</th>
                  <th scope="col">Hiển thị</th>
                  <th scope="col" className="text-right">
                    Số mục
                  </th>
                </tr>
              </thead>
              <tbody>
                {COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === section).map((c) => (
                  <tr key={c}>
                    <th scope="row" className="font-medium">
                      <Link href={`/admin/${c}` as Route} className="text-ink">
                        {COLLECTIONS[c].label}
                      </Link>
                    </th>
                    <td>
                      {COLLECTIONS[c].alwaysPrivate ? (
                        <Badge tone="private">riêng tư</Badge>
                      ) : isCollectionPublic(c) ? (
                        <Badge>công khai</Badge>
                      ) : (
                        <Badge tone="draft">khu vực đang tắt</Badge>
                      )}
                    </td>
                    <td className="text-right">{counts[c] ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
        <section aria-labelledby="storage" className="admin-fieldset">
          <h2 id="storage">Storage</h2>
          <p>
            Driver: <code>{storageDriver()}</code>. Sửa file .md trực tiếp trong storage xong thì bấm đồng bộ.
          </p>
          <SyncButton />
        </section>
      </div>
    </>
  )
}
