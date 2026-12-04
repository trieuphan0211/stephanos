import Link from 'next/link'
import type { Route } from 'next'
import { AdminHead } from '@/components/admin/AdminHead'
import { SyncButton } from '@/components/admin/SyncButton'
import { Badge } from '@/components/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { requireOwner } from '@/lib/auth/server'
import { ownerRecent, type OwnerRecent } from '@/lib/owner'
import { hiddenPageKeys } from '@/lib/pages'
import { COLLECTIONS, COLLECTION_NAMES } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'
import { storageDriver } from '@/lib/storage'
import { countByStatus, isCollectionPublic } from '@/lib/visibility'

// Tổng quan QUẢN TRỊ PUBLIC: cái gì đang hiện cho khách, cái gì còn nháp hoặc đang ẩn.
// Collection luôn riêng tư không nằm ở đây (xem trong sổ tay riêng /me).

const PUBLIC_ABLE = COLLECTION_NAMES.filter((c) => !COLLECTIONS[c].alwaysPrivate)
const DAY = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'Asia/Ho_Chi_Minh' })

function Recent({ id, title, rows, empty }: { id: string; title: string; rows: OwnerRecent[]; empty: string }) {
  return (
    <Card className="gap-4" role="region" aria-labelledby={id}>
      <CardHeader>
        <CardTitle id={id} className="text-base font-semibold">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-muted-foreground">{empty}</p>
        ) : (
          <ul className="grid divide-y divide-border [&>li]:py-2.5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0">
            {rows.map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-4">
                <Link href={`/admin/${r.collection}/${r.id}` as Route} className="min-w-0 truncate text-foreground">
                  {r.title}
                </Link>
                <span className="shrink-0 text-sm text-muted-foreground">
                  {COLLECTIONS[r.collection].label}, {DAY.format(r.updatedAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export default async function AdminHome() {
  const owner = await requireOwner()
  const [counts, recent, hidden] = await Promise.all([countByStatus(owner), ownerRecent(60, owner), hiddenPageKeys()])
  // Khách thấy được: khu vực bật trong env và trang không bị ẩn ở /admin/pages.
  const reachable = (c: (typeof PUBLIC_ABLE)[number]) => isCollectionPublic(c) && !hidden.includes(c)
  const zero = { public: 0, draft: 0, private: 0 }
  const sum = (k: keyof typeof zero) => PUBLIC_ABLE.reduce((n, c) => n + (reachable(c) || k !== 'public' ? (counts[c] ?? zero)[k] : 0), 0)
  const mine = recent.filter((r) => !COLLECTIONS[r.collection].alwaysPrivate)
  const drafts = mine.filter((r) => r.draft).slice(0, 6)
  const edited = mine.slice(0, 6)

  return (
    <>
      <AdminHead title="Overview" description="Public site content: what visitors see, what is still a draft, and what is hidden." />

      <dl className="mb-6 grid gap-4 sm:grid-cols-3">
        {(
          [
            ['public', 'Visible to visitors'],
            ['draft', 'Drafts'],
            ['private', 'Hidden (private)'],
          ] as const
        ).map(([k, label]) => (
          <Card key={k} className="gap-1 px-6 py-5">
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">{sum(k)}</dd>
          </Card>
        ))}
      </dl>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <Recent id="drafts" title="Pending drafts" rows={drafts} empty="No drafts." />
        <Recent id="edited" title="Recently edited" rows={edited} empty="Nothing yet." />
      </div>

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
                    <TableHead className="text-right">Visible</TableHead>
                    <TableHead className="text-right">Drafts</TableHead>
                    <TableHead className="pr-4 text-right">Hidden</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {PUBLIC_ABLE.filter((c) => COLLECTIONS[c].section === section).map((c) => {
                    const n = counts[c] ?? zero
                    return (
                      <TableRow key={c}>
                        <TableHead scope="row" className="pl-4 font-medium">
                          <span className="inline-flex items-center gap-2">
                            <Link href={`/admin/${c}` as Route} data-slot="table-link" className="text-foreground hover:text-brand">
                              {COLLECTIONS[c].label}
                            </Link>
                            {!isCollectionPublic(c) ? (
                              <Badge tone="draft">section off</Badge>
                            ) : (
                              hidden.includes(c) && <Badge tone="draft">page hidden</Badge>
                            )}
                          </span>
                        </TableHead>
                        <TableCell className="text-right tabular-nums">{reachable(c) ? n.public : 0}</TableCell>
                        <TableCell className="text-right text-muted-foreground tabular-nums">{n.draft}</TableCell>
                        <TableCell className="pr-4 text-right text-muted-foreground tabular-nums">{n.private}</TableCell>
                      </TableRow>
                    )
                  })}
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
              Driver: <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">{storageDriver()}</code>. After editing .md files directly in storage,
              press sync.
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
