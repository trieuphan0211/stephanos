'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

// Dòng thời gian dọc, nhóm theo năm. Dữ liệu render sẵn ở server; bộ lọc category chỉ ẩn/hiện.

export type TimelineItem = {
  slug: string
  title: string
  date: string
  category: string
  categoryLabel: string
  description: string
}

export function TimelineView({
  items,
  categories,
  years,
}: {
  items: TimelineItem[]
  categories: { value: string; label: string }[]
  years: number[]
}) {
  const [cat, setCat] = useState('')
  const shown = cat ? items.filter((i) => i.category === cat) : items
  const byYear = new Map<string, TimelineItem[]>()
  for (const i of shown) {
    const y = i.date.slice(0, 4)
    byYear.set(y, [...(byYear.get(y) ?? []), i])
  }
  const yearPages = new Set(years.map(String))

  return (
    <div className="grid gap-10">
      {categories.length > 1 && (
        <div className="grid gap-2">
          <span id="tl-filter" className="text-sm text-muted-foreground">
            Filter by category
          </span>
          <div role="group" aria-labelledby="tl-filter" className="flex flex-wrap gap-2">
            {[{ value: '', label: 'All' }, ...categories].map((c) => (
              <Button
                key={c.value || 'all'}
                type="button"
                size="sm"
                variant={cat === c.value ? 'default' : 'outline'}
                aria-pressed={cat === c.value}
                onClick={() => setCat(c.value)}
              >
                {c.label}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {cat ? `${shown.length} milestones in ${categories.find((c) => c.value === cat)?.label}.` : `${items.length} milestones.`}
          </p>
        </div>
      )}

      {[...byYear].map(([year, list]) => (
        <section key={year} aria-labelledby={`y-${year}`} className="grid gap-6 sm:grid-cols-[8rem_minmax(0,1fr)]">
          <h2 id={`y-${year}`} className="text-3xl tabular-nums sm:sticky sm:top-24 sm:self-start">
            {yearPages.has(year) ? (
              <Link href={`/year/${year}` as Route} className="text-foreground no-underline hover:underline">
                {year}
              </Link>
            ) : (
              year
            )}
          </h2>
          <ol className="grid gap-8 border-l border-border pl-6">
            {list.map((i) => (
              <li key={i.slug} id={i.slug} className="relative grid max-w-[60ch] scroll-mt-24 gap-1.5 rounded-md target:ring-2 target:ring-brand/60">
                <span aria-hidden="true" className="absolute top-2 -left-[calc(1.5rem+4.5px)] size-2 rounded-full bg-brand ring-4 ring-background" />
                <span className="text-sm text-muted-foreground tabular-nums">
                  {i.date}, {i.categoryLabel}
                </span>
                {/* Mốc không có trang riêng: nội dung đầy đủ nằm ngay đây (URL cũ được chuyển về #slug). */}
                <h3 className="text-lg font-medium tracking-normal text-foreground">{i.title}</h3>
                {i.description && <p className="text-foreground-2">{i.description}</p>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  )
}
