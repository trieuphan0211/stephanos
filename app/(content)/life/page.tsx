import type { Metadata } from 'next'
import Link from 'next/link'
import type { Route } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { HabitGrid } from '@/components/HabitGrid'
import { PageHead } from '@/components/PageHead'
import { ProgressBar } from '@/components/ProgressBar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getOwner } from '@/lib/auth/server'
import { labelOf } from '@/lib/display'
import { habitCountsSince, isoDay } from '@/lib/habits'
import { booksNow, currentGoals, goalProgress } from '@/lib/overview'
import { publicCounts, publicNav } from '@/lib/public'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'
import { publicSections, SECTION_LABEL } from '@/lib/sections'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// Tổng quan phần Cuộc sống: mục tiêu năm, sách, media, chuyến đi gần nhất, một câu muốn nhớ.
// Phần công khai đọc dữ liệu public có cache. Lưới thói quen (habits luôn private) chỉ render
// ở server khi đúng owner đăng nhập, trong một <Suspense> riêng: khách nhận về rỗng.

export const metadata: Metadata = {
  title: 'Cuộc sống',
  description: 'Tổng quan phần cuộc sống trong sổ tay Stephanos: mục tiêu, sách, phim, những chuyến đi.',
  alternates: { canonical: '/life' },
}

const HABIT_WEEKS = 26

/** (Owner) Lưới thói quen. Khách: không render gì, không truy vấn habits. */
async function OwnerHabits() {
  const owner = await getOwner()
  if (!owner) return null
  const habits = await getVisible('habits', owner)
  const today = new Date() // sau khi đọc session nên chạy lúc request, không bị prerender
  const since = new Date(today)
  since.setUTCDate(since.getUTCDate() - HABIT_WEEKS * 7 - 7)
  const counts = await habitCountsSince(isoDay(since), owner)
  return (
    <Card className="gap-5" role="region" aria-labelledby="habits">
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="grid gap-1">
          <CardTitle id="habits" className="text-xl font-semibold">
            Thói quen
          </CardTitle>
          <CardDescription>Chỉ bạn thấy phần này. Đánh dấu trong trang quản trị.</CardDescription>
        </div>
        <Link href={'/admin/habit-log' as Route} className="inline-block py-1 text-sm text-foreground">
          Mở log thói quen
        </Link>
      </CardHeader>
      <CardContent>
        {habits.length === 0 ? (
          <p className="text-muted-foreground">Chưa có thói quen nào.</p>
        ) : (
          <HabitGrid counts={counts} habits={habits.length} today={today} weeks={HABIT_WEEKS} />
        )}
      </CardContent>
    </Card>
  )
}

function Block({ id, title, href, more, children }: { id: string; title: string; href: string; more: string; children: React.ReactNode }) {
  return (
    <Card className="gap-5" role="region" aria-labelledby={id}>
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-2">
        <CardTitle id={id} className="text-xl font-semibold">
          {title}
        </CardTitle>
        <Link href={href as Route} className="inline-block py-1 text-sm text-foreground">
          {more}
        </Link>
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  )
}

const rows = 'grid divide-y divide-border [&>li]:py-3 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0'

export default async function LifePage() {
  if (!publicSections().includes('life')) notFound()
  const pub = (c: Parameters<typeof isCollectionPublic>[0]) => isCollectionPublic(c)
  const [goals, books, media, travel, quotes, counts] = await Promise.all([
    pub('goals') ? getVisible('goals', 'public') : [],
    pub('books') ? getVisible('books', 'public') : [],
    pub('media') ? getVisible('media', 'public') : [],
    pub('travel') ? getVisible('travel', 'public') : [],
    pub('quotes') ? getVisible('quotes', 'public') : [],
    publicCounts(),
  ])
  const g = currentGoals(goals)
  const b = booksNow(books)
  const watching = media.filter((m) => m.data.status === 'in-progress').slice(0, 4)
  const trip = travel[0]
  const quote = quotes[0]
  const links = (await publicNav()).life.filter((i) => i.href !== '/life')

  return (
    <div className="container-page pt-10 pb-(--section-gap-s) lg:pt-14">
      <PageHead
        crumbs={[{ label: 'Stephanos', href: '/' }, { label: SECTION_LABEL.life }]}
        title="Cuộc sống"
        standfirst="Mục tiêu, sách, phim và những chuyến đi, gom về một trang."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={null}>
          <div className="empty:hidden lg:col-span-2">
            <OwnerHabits />
          </div>
        </Suspense>

        {g.goals.length > 0 && (
          <Block id="goals" title={`Mục tiêu ${g.year}`} href="/goals" more="Mọi mục tiêu">
            <ul className={rows}>
              {g.goals.map((x) => {
                const p = goalProgress(x)
                return (
                  <li key={x.slug} className="grid gap-2">
                    <div className="flex items-baseline justify-between gap-3">
                      <Link href={`/goals/${x.slug}` as Route} className="inline-block py-1 text-foreground">
                        {x.title}
                      </Link>
                      <span className="shrink-0 text-sm text-muted-foreground">{labelOf(x.data.status)}</span>
                    </div>
                    {p !== null && <ProgressBar value={p} label={`Tiến độ ${x.title}`} />}
                  </li>
                )
              })}
            </ul>
          </Block>
        )}

        {b.items.length > 0 && (
          <Block id="books" title={`Sách ${b.label.toLowerCase()}`} href="/books" more="Tủ sách">
            <ul className={rows}>
              {b.items.map((x) => (
                <li key={x.slug} className="grid gap-0.5">
                  <Link href={`/books/${x.slug}` as Route} className="inline-block py-1 text-foreground">
                    {x.title}
                  </Link>
                  <span className="text-sm text-muted-foreground">{x.data.author}</span>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {watching.length > 0 && (
          <Block id="media" title="Đang xem, đang nghe" href="/media" more="Mọi media">
            <ul className={rows}>
              {watching.map((x) => (
                <li key={x.slug} className="flex items-baseline justify-between gap-3">
                  <Link href={`/media/${x.slug}` as Route} className="inline-block py-1 text-foreground">
                    {x.title}
                  </Link>
                  <span className="text-sm text-muted-foreground">{labelOf(x.data.kind)}</span>
                </li>
              ))}
            </ul>
          </Block>
        )}

        {trip && (
          <Block id="trip" title="Chuyến đi gần nhất" href="/travel" more="Mọi chuyến đi">
            <div className="grid gap-1">
              <Link href={`/travel/${trip.slug}` as Route} className="text-lg text-foreground">
                {trip.title}
              </Link>
              <span className="text-sm text-muted-foreground tabular-nums">
                {trip.data.place}, {trip.data.country}. {trip.data.startDate} đến {trip.data.endDate}
              </span>
            </div>
          </Block>
        )}

        {quote && (
          <Block id="quote" title="Câu muốn nhớ" href="/quotes" more="Mọi câu">
            <figure className="grid gap-2">
              <blockquote className="font-prose text-xl text-foreground italic">{quote.title}</blockquote>
              {quote.data.author && <figcaption className="text-sm text-muted-foreground">{quote.data.author}</figcaption>}
            </figure>
          </Block>
        )}

        <Block id="all" title="Mọi mục" href="/" more="Trang chủ">
          <ul className="flex flex-wrap gap-2">
            {links.map((i) => {
              const c = COLLECTION_NAMES.find((n) => `/${n}` === i.href)
              const n = c ? counts[c] : undefined
              return (
                <li key={i.href}>
                  <Link href={i.href as Route} className="inline-flex no-underline">
                    <Badge variant="outline" className="h-8 px-3 text-sm font-normal text-foreground">
                      {i.label}
                      {n ? <span className="text-muted-foreground tabular-nums">{n}</span> : null}
                    </Badge>
                  </Link>
                </li>
              )
            })}
          </ul>
        </Block>
      </div>
    </div>
  )
}
