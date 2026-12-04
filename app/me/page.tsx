import type { Metadata, Route } from 'next'
import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { BookOpenIcon, PencilIcon } from 'lucide-react'
import { todayJournalAction } from '@/app/me/actions'
import { HabitToggle } from '@/components/admin/HabitToggle'
import { Badge } from '@/components/Badge'
import { QuickNote } from '@/components/me/QuickNote'
import { PageHead } from '@/components/PageHead'
import { ProgressBar } from '@/components/ProgressBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { db } from '@/db'
import { habitLogs } from '@/db/schema'
import { requireOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { currentGoals, goalProgress } from '@/lib/overview'
import { ownerRecent } from '@/lib/owner'
import { COLLECTIONS } from '@/lib/schemas/collections'
import { longDayVN, todayVN } from '@/lib/today'
import { getVisible, isEntryPublic } from '@/lib/visibility'

// HÔM NAY: trang đầu của sổ tay riêng, cho việc làm hằng ngày:
// ghi nhanh, nhật ký hôm nay, điểm danh thói quen, mục tiêu đang làm, rồi những gì vừa sửa.

export const metadata: Metadata = { title: 'Hôm nay' }

const DAY = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'numeric', timeZone: 'Asia/Ho_Chi_Minh' })

function Panel({ id, title, action, children }: { id: string; title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="gap-5" role="region" aria-labelledby={id}>
      <CardHeader className="flex flex-wrap items-center justify-between gap-2">
        <CardTitle id={id} className="text-base font-semibold">
          {title}
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="min-w-0">{children}</CardContent>
    </Card>
  )
}

const rows = 'grid divide-y divide-border [&>li]:py-2.5 [&>li:first-child]:pt-0 [&>li:last-child]:pb-0'

export default async function Today() {
  const owner = await requireOwner()
  const day = todayVN()
  const [journal, habits, goals, logs, recent] = await Promise.all([
    getVisible('journal', owner),
    getVisible('habits', owner),
    getVisible('goals', owner),
    db.select().from(habitLogs).where(eq(habitLogs.date, day)),
    ownerRecent(8, owner),
  ])
  const diary = journal.find((j) => j.slug === day)
  const notes = journal.filter((j) => j.data.kind === 'idea').slice(0, 5)
  const done = new Set(logs.map((l) => l.habitSlug))
  const g = currentGoals(goals)

  return (
    <>
      <PageHead title="Hôm nay" standfirst={longDayVN()} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div className="grid gap-6">
          <Card className="p-6">
            <QuickNote />
          </Card>
          {notes.length > 0 && (
            <Panel
              id="notes"
              title="Ghi nhanh gần đây"
              action={
                <Link href={`${ME}/journal` as Route} className="py-1 text-sm text-foreground">
                  Cả nhật ký
                </Link>
              }
            >
              <ul className={rows}>
                {notes.map((n) => (
                  <li key={n.slug} className="flex items-baseline justify-between gap-4">
                    <Link href={`${ME}/journal/${n.slug}` as Route} className="min-w-0 truncate text-foreground">
                      {n.title}
                    </Link>
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">{n.date ? DAY.format(new Date(n.date)) : ''}</span>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <div className="grid gap-6">
          <Panel id="diary" title="Nhật ký hôm nay">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-muted-foreground">{diary ? diary.title : 'Chưa viết gì hôm nay.'}</p>
              <div className="flex gap-2">
                {diary && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`${ME}/journal/${day}` as Route}>
                      <BookOpenIcon aria-hidden="true" />
                      Đọc
                    </Link>
                  </Button>
                )}
                <form action={todayJournalAction}>
                  <Button type="submit" size="sm">
                    <PencilIcon aria-hidden="true" />
                    {diary ? 'Viết tiếp' : 'Bắt đầu viết'}
                  </Button>
                </form>
              </div>
            </div>
          </Panel>

          <Panel
            id="habits"
            title="Thói quen hôm nay"
            action={
              <Link href={`${ME}/habit-log` as Route} className="py-1 text-sm text-foreground">
                14 ngày qua
              </Link>
            }
          >
            {habits.length === 0 ? (
              <p className="text-muted-foreground">Chưa có thói quen nào.</p>
            ) : (
              <ul className={rows}>
                {habits.map((h) => (
                  <li key={h.slug}>
                    <label className="flex cursor-pointer items-center gap-3">
                      <HabitToggle date={day} habit={h.slug} done={done.has(h.slug)} label={`${h.data.name} hôm nay`} />
                      <span className="text-foreground">{h.data.name}</span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {g.goals.length > 0 && (
            <Panel
              id="goals"
              title={`Mục tiêu ${g.year}`}
              action={
                <Link href={`${ME}/goals` as Route} className="py-1 text-sm text-foreground">
                  Mọi mục tiêu
                </Link>
              }
            >
              <ul className={rows}>
                {g.goals.map((x) => {
                  const p = goalProgress(x)
                  return (
                    <li key={x.slug} className="grid gap-2">
                      <Link href={`${ME}/goals/${x.slug}` as Route} className="text-foreground">
                        {x.title}
                      </Link>
                      {p !== null && <ProgressBar value={p} label={`Tiến độ ${x.title}`} />}
                    </li>
                  )
                })}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      <section aria-labelledby="recent" className="mt-16">
        <h2 id="recent" className="mb-4 text-2xl">
          Vừa cập nhật
        </h2>
        <ul className="grid divide-y divide-border border-y border-border">
          {recent.map((r) => (
            <li key={`${r.collection}/${r.slug}`} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                <Link href={`${ME}/${r.collection}/${r.slug}` as Route} className="text-foreground">
                  {r.title}
                </Link>
                {!isEntryPublic(r) && r.draft && <Badge tone="draft">nháp</Badge>}
              </div>
              <span className="text-sm text-muted-foreground">
                {COLLECTIONS[r.collection].label}, {DAY.format(r.updatedAt)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}
