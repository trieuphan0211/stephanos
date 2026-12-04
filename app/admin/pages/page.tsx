import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { ExternalLinkIcon } from 'lucide-react'
import { AdminHead } from '@/components/admin/AdminHead'
import { PageToggle } from '@/components/admin/PageToggle'
import { Badge } from '@/components/Badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { requireOwner } from '@/lib/auth/server'
import { hiddenPageKeys, PUBLIC_PAGES } from '@/lib/pages'
import { SECTION_LABEL, SECTIONS, publicSections } from '@/lib/sections'
import { countByStatus } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Visible pages' }

// Chọn trang public nào khách được vào xem. Trang bị ẩn: biến khỏi menu, footer, sitemap, tìm kiếm,
// URL trả 404. Nội dung không mất, vẫn đọc và sửa được trong sổ tay riêng.
// Khu vực tắt bằng NEXT_PUBLIC_SECTIONS (env) thì không bật lại được ở đây.

export default async function AdminPages() {
  const owner = await requireOwner()
  const [hidden, counts] = await Promise.all([hiddenPageKeys(), countByStatus(owner)])
  const sections = publicSections()

  return (
    <>
      <AdminHead
        title="Visible pages"
        description="Uncheck to hide a page from visitors: it leaves the menu, sitemap and search, and its URL returns 404. The content stays in your private notebook."
      />
      <div className="grid gap-6">
        {SECTIONS.map((s) => {
          const on = sections.includes(s)
          return (
            <Card key={s} className="gap-2 pb-2">
              <CardHeader className="flex flex-wrap items-center gap-3">
                <CardTitle>
                  <h2 id={`p-${s}`} className="text-lg tracking-normal">
                    {SECTION_LABEL[s]}
                  </h2>
                </CardTitle>
                {!on && <Badge tone="draft">section off in env</Badge>}
              </CardHeader>
              <CardContent className="px-2">
                <Table aria-labelledby={`p-${s}`} className="table-fixed">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-4">Trang</TableHead>
                      <TableHead className="hidden w-36 sm:table-cell">Path</TableHead>
                      <TableHead className="w-24 text-right whitespace-normal sm:w-36">Visible items</TableHead>
                      <TableHead className="w-24 text-center whitespace-normal sm:w-36">Show to visitors</TableHead>
                      <TableHead className="w-14 pr-4 text-right">
                        <span className="sr-only">Xem</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {PUBLIC_PAGES.filter((p) => p.section === s).map((p) => {
                      const shown = on && !hidden.includes(p.key)
                      const n = p.isCollection ? (counts[p.key]?.public ?? 0) : null
                      return (
                        <TableRow key={p.key}>
                          <TableHead scope="row" className="pl-4 font-medium whitespace-normal text-foreground">
                            <span className="inline-flex flex-wrap items-center gap-2">
                              {p.label}
                              {shown && n === 0 && <Badge tone="draft">empty, left out of the menu</Badge>}
                            </span>
                          </TableHead>
                          <TableCell className="hidden text-muted-foreground sm:table-cell">
                            <code>{p.href}</code>
                          </TableCell>
                          <TableCell className="text-right text-muted-foreground tabular-nums">{n ?? ''}</TableCell>
                          <TableCell className="text-center">
                            <PageToggle page={p.key} shown={shown} disabled={!on} label={`Show the ${p.label} page to visitors`} />
                          </TableCell>
                          <TableCell className="pr-4 text-right">
                            {shown && (
                              <Button asChild variant="ghost" size="icon" title="View as visitor">
                                <Link href={p.href as Route} aria-label={`View as visitor: ${p.label}`}>
                                  <ExternalLinkIcon aria-hidden="true" />
                                </Link>
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </>
  )
}
