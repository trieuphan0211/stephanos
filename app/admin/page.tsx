import Link from 'next/link'
import type { Route } from 'next'
import { AdminHead } from '@/components/admin/AdminHead'
import { SyncButton } from '@/components/admin/SyncButton'
import { Badge } from '@/components/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { requireOwner } from '@/lib/auth/server'
import { COLLECTIONS, COLLECTION_NAMES } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { storageDriver } from '@/lib/storage'
import { countByCollection, isCollectionPublic } from '@/lib/visibility'

export default async function AdminHome() {
  const owner = await requireOwner()
  const counts = await countByCollection(owner)
  const total = (s: (typeof SECTIONS)[number]) =>
    COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === s).reduce((n, c) => n + (counts[c] ?? 0), 0)
  return (
    <>
      <AdminHead title="Tổng quan" description="Số mục theo collection, kể cả mục riêng tư và bản nháp." />

      {/* Tổng số mục mỗi khu vực. */}
      <dl className="mb-6 grid gap-4 sm:grid-cols-3">
        {SECTIONS.map((s) => (
          <Card key={s} className="gap-1 px-6 py-5">
            <dt className="text-sm text-muted-foreground">{SECTION_LABEL[s]}</dt>
            <dd className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">{total(s)}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid gap-6">
        {SECTIONS.map((section) => (
          <Card key={section} className="gap-2 pb-2">
            <CardHeader>
              <CardTitle>
                <h2 id={`s-${section}`} className="text-lg tracking-normal">
                  {SECTION_LABEL[section]}
                </h2>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2">
              <Table aria-labelledby={`s-${section}`}>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-4">Collection</TableHead>
                    <TableHead>Hiển thị</TableHead>
                    <TableHead className="pr-4 text-right">Số mục</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === section).map((c) => (
                    <TableRow key={c}>
                      <TableCell className="pl-4 font-medium">
                        <Link href={`/admin/${c}` as Route} data-slot="table-link" className="text-foreground hover:text-brand">
                          {COLLECTIONS[c].label}
                        </Link>
                      </TableCell>
                      <TableCell>
                        {COLLECTIONS[c].alwaysPrivate ? (
                          <Badge tone="private">riêng tư</Badge>
                        ) : isCollectionPublic(c) ? (
                          <Badge>công khai</Badge>
                        ) : (
                          <Badge tone="draft">khu vực đang tắt</Badge>
                        )}
                      </TableCell>
                      <TableCell className="pr-4 text-right tabular-nums">{counts[c] ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}

        <Card className="gap-4">
          <CardHeader>
            <CardTitle>
              <h2 className="text-lg tracking-normal">Storage</h2>
            </CardTitle>
            <CardDescription>
              Driver: <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">{storageDriver()}</code>. Sửa file .md trực tiếp
              trong storage xong thì bấm đồng bộ.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <SyncButton />
          </CardContent>
        </Card>
      </div>
    </>
  )
}
