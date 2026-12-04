import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageHead } from '@/components/PageHead'
import { TimelineView, type TimelineItem } from '@/components/TimelineView'
import { labelOf } from '@/lib/display'
import { publicYears } from '@/lib/public'
import { SECTION_LABEL } from '@/lib/sections'
import { isPageShown } from '@/lib/pages'
import { getVisible } from '@/lib/visibility'

// /timeline: dòng thời gian dọc (route tĩnh này được ưu tiên hơn /[collection]).
// Năm có trang "Stephanos [năm]" thì tiêu đề năm là link tới /year/[năm].

export const metadata: Metadata = {
  title: 'Timeline',
  description: 'Các mốc đáng nhớ của Phan Ngọc Triệu: học tập, công việc, những chuyến đi và thành tích.',
  alternates: { canonical: '/timeline' },
}

const CATEGORIES = ['education', 'work', 'personal', 'travel', 'achievement'] as const

export default async function TimelinePage() {
  if (!(await isPageShown('timeline'))) notFound()
  const [entries, years] = await Promise.all([getVisible('timeline', 'public'), publicYears()])
  // getVisible trả mới nhất trước: timeline đọc từ mới tới cũ.
  const items: TimelineItem[] = entries.map((e) => ({
    slug: e.slug,
    title: e.title,
    date: e.data.date,
    category: e.data.category,
    categoryLabel: labelOf(e.data.category),
    description: e.data.description,
  }))
  const present = new Set(items.map((i) => i.category))
  const categories = CATEGORIES.filter((c) => present.has(c)).map((c) => ({
    value: c,
    label: labelOf(c),
  }))

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL.about }]}
        title="Timeline"
        standfirst="Các mốc đáng nhớ, mới nhất ở trên. Bấm vào một năm để xem mọi thứ của năm đó."
        count={items.length > 0 ? { value: items.length, unit: 'mốc' } : undefined}
      />
      {items.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">Chưa có mốc nào.</p>
      ) : (
        <TimelineView items={items} categories={categories} years={years} />
      )}
    </div>
  )
}
