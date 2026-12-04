import type { Metadata } from 'next'
import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { PageHead } from '@/components/PageHead'
import { ProgressBar } from '@/components/ProgressBar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { labelOf } from '@/lib/display'
import { publicRoadmapLinks, type LinkedEntry } from '@/lib/public'
import { getRoadmap, progressOf, sumProgress, type RoadmapNode } from '@/lib/roadmap'
import { COLLECTIONS } from '@/lib/schemas/collections'
import { isPageShown } from '@/lib/pages'
import { SECTION_LABEL } from '@/lib/sections'
import { cn } from '@/lib/utils'
import { entryHref } from '@/lib/entry-href'

// Roadmap học AI: cây kỹ năng (sửa trong /admin/roadmap), % hoàn thành theo node lá đã xong.
// Mỗi node liệt kê entry CÔNG KHAI gắn với nó (learning qua roadmapNode, còn lại qua tag trùng id node).

export const metadata: Metadata = {
  title: 'Roadmap',
  description: "Phan Ngoc Trieu's AI learning roadmap: from foundational math to specialization, with progress.",
  alternates: { canonical: '/roadmap' },
}

const STATUS_TONE: Record<RoadmapNode['status'], string> = {
  done: 'border-brand/40 bg-brand-soft text-brand',
  learning: 'border-border-strong text-foreground',
  todo: 'border-border text-muted-foreground',
}

function StatusBadge({ status }: { status: RoadmapNode['status'] }) {
  return (
    <Badge variant="outline" className={cn('font-normal', STATUS_TONE[status])}>
      {labelOf(status)}
    </Badge>
  )
}

function Linked({ items }: { items: LinkedEntry[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 text-sm">
      {items.map((e) => (
        <li key={`${e.collection}/${e.slug}`}>
          <Link href={entryHref(e.collection, e.slug) as Route} className="inline-block py-1 text-foreground-2">
            {e.title}
          </Link>
          <span className="text-muted-foreground">
            {' '}
            ({COLLECTIONS[e.collection].label}
            {e.progress !== undefined ? `, ${e.progress}%` : ''})
          </span>
        </li>
      ))}
    </ul>
  )
}

export default async function RoadmapPage() {
  if (!(await isPageShown('roadmap'))) notFound()
  const roots = await getRoadmap()
  const ids = roots.flatMap(function all(n): string[] {
    return [n.id, ...n.children.flatMap(all)]
  })
  const links = await publicRoadmapLinks(ids)
  const total = sumProgress(roots)

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL.work }]}
        title="Roadmap"
        standfirst="My AI learning roadmap, from foundational math to specialization. Each node comes with its materials and notes."
        count={total.total > 0 ? { value: total.percent, unit: '% complete' } : undefined}
      />

      {roots.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">No roadmap yet.</p>
      ) : (
        <ol className="grid gap-6 lg:grid-cols-2">
          {roots.map((root, i) => {
            const p = progressOf(root)
            return (
              <li key={root.id}>
                <Card className="h-full gap-5" aria-labelledby={`rm-${root.id}`} role="region">
                  <CardHeader className="gap-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
                      <CardTitle id={`rm-${root.id}`} className="text-xl font-semibold">
                        <span className="text-muted-foreground tabular-nums">{i + 1}.</span> {root.title}
                      </CardTitle>
                      <span className="text-sm text-muted-foreground tabular-nums">
                        {p.done}/{p.total} xong
                        {p.learning > 0 ? `, ${p.learning} in progress` : ''}
                      </span>
                    </div>
                    <ProgressBar value={p.percent} label={`Progress: ${root.title}`} />
                    {links[root.id] && <Linked items={links[root.id]!} />}
                  </CardHeader>
                  {root.children.length > 0 && (
                    <CardContent>
                      <ul className="grid divide-y divide-border">
                        {root.children.map((n) => (
                          <li key={n.id} className="grid gap-2 py-3 first:pt-0 last:pb-0">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-foreground">{n.title}</span>
                              <StatusBadge status={n.status} />
                            </div>
                            {links[n.id] && <Linked items={links[n.id]!} />}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  )}
                </Card>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
