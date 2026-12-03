import type { Metadata } from 'next'
import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { PageHead } from '@/components/PageHead'
import { Button } from '@/components/ui/button'
import { dateLabel, DISPLAY } from '@/lib/display'
import type { EntrySummary } from '@/lib/entries/types'
import { publicByYear, publicYears } from '@/lib/public'
import { COLLECTIONS, type CollectionName } from '@/lib/schemas/collections'
import { entryHref } from '@/lib/entry-href'

// "Stephanos [năm]": tự gom mọi entry CÔNG KHAI có ngày trong năm (dự án, thí nghiệm, sách, phim,
// chuyến đi, thành tích, bài viết, mốc timeline...). Papers không có ở đây (xem lib/public.ts).

// Năm lạ / năm không có gì: proxy.ts trả 404 thật trước khi stream; trang vẫn tự kiểm tra (lớp hai).
export const instant = false

/** Thứ tự các nhóm trong trang năm. */
const ORDER: CollectionName[] = ['timeline', 'achievements', 'projects', 'experiments', 'blog', 'goals', 'books', 'media', 'travel']

function parseYear(raw: string): number | null {
  return /^\d{4}$/.test(raw) ? Number(raw) : null
}

export async function generateStaticParams() {
  const years = await publicYears()
  // Cache Components yêu cầu ít nhất 1 param.
  return (years.length ? years : [2026]).map((y) => ({ year: String(y) }))
}

export async function generateMetadata({ params }: PageProps<'/year/[year]'>): Promise<Metadata> {
  const y = parseYear((await params).year)
  if (!y) return { title: 'Không tìm thấy' }
  return {
    title: `Stephanos ${y}`,
    description: `Năm ${y} của Phan Ngọc Triệu: dự án, việc học, sách, những chuyến đi và các mốc đáng nhớ.`,
    alternates: { canonical: `/year/${y}` },
  }
}

export default async function YearPage({ params }: PageProps<'/year/[year]'>) {
  const y = parseYear((await params).year)
  if (!y) notFound()
  const [list, years] = await Promise.all([publicByYear(y), publicYears()])
  if (list.length === 0) notFound()

  const groups = new Map<CollectionName, EntrySummary[]>()
  for (const e of list) groups.set(e.collection, [...(groups.get(e.collection) ?? []), e])
  const ordered = [...ORDER.filter((c) => groups.has(c)), ...[...groups.keys()].filter((c) => !ORDER.includes(c))]
  const idx = years.indexOf(y)
  const newer = idx > 0 ? years[idx - 1] : undefined
  const older = idx >= 0 && idx < years.length - 1 ? years[idx + 1] : undefined

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[
          { label: 'Stephanos', href: '/' },
          { label: 'Timeline', href: '/timeline' },
        ]}
        title={`Stephanos ${y}`}
        standfirst={`Mọi thứ được ghi lại trong năm ${y}, cũ nhất ở trên.`}
        count={{ value: list.length, unit: 'mục' }}
      />

      <dl className="mb-12 flex flex-wrap gap-x-10 gap-y-4 border-y border-border py-6">
        {ordered.map((c) => (
          <div key={c} className="grid gap-0.5">
            <dt className="order-2 text-sm text-muted-foreground">{COLLECTIONS[c].label}</dt>
            <dd className="order-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">{groups.get(c)!.length}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-12">
        {ordered.map((c) => (
          <section key={c} aria-labelledby={`g-${c}`} className="grid gap-4 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <h2 id={`g-${c}`} className="text-2xl">
              {COLLECTIONS[c].label}
            </h2>
            <ul className="grid divide-y divide-border border-y border-border">
              {groups.get(c)!.map((e) => {
                const summary = DISPLAY[c].summary(e)[0]
                return (
                  <li key={e.slug} className="grid gap-1 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-6">
                    <div className="grid min-w-0 gap-1">
                      <Link href={entryHref(c, e.slug) as Route} className="text-foreground">
                        {e.title}
                      </Link>
                      {summary && <span className="line-clamp-2 text-sm text-muted-foreground">{summary}</span>}
                    </div>
                    <span className="text-sm text-muted-foreground tabular-nums sm:text-right">{dateLabel(c, e.date, e.data)}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      {(newer || older) && (
        <nav aria-label="Các năm khác" className="mt-14 flex flex-wrap justify-between gap-3 border-t border-border pt-6">
          {older ? (
            <Button asChild variant="outline">
              <Link href={`/year/${older}` as Route}>
                <ChevronLeftIcon aria-hidden="true" />
                Stephanos {older}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {newer && (
            <Button asChild variant="outline">
              <Link href={`/year/${newer}` as Route}>
                Stephanos {newer}
                <ChevronRightIcon aria-hidden="true" />
              </Link>
            </Button>
          )}
        </nav>
      )}
    </div>
  )
}
