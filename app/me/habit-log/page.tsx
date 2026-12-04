import type { Metadata } from 'next'
import { gte } from 'drizzle-orm'
import { db } from '@/db'
import { habitLogs } from '@/db/schema'
import { HabitToggle } from '@/components/admin/HabitToggle'
import { HabitGrid } from '@/components/HabitGrid'
import { PageHead } from '@/components/PageHead'
import { Card } from '@/components/ui/card'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { requireOwner } from '@/lib/auth/server'
import { habitCountsSince, isoDay } from '@/lib/habits'
import { getVisible } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Habits' }

const DAYS = 14

export default async function HabitLog() {
  const owner = await requireOwner()
  const habits = await getVisible('habits', owner)
  const today = new Date()
  const days = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    return d.toISOString().slice(0, 10)
  })
  const logs = await db
    .select()
    .from(habitLogs)
    .where(gte(habitLogs.date, days.at(-1)!))
  const done = new Set(logs.map((l) => `${l.date}|${l.habitSlug}`))
  const since = new Date(today)
  since.setUTCDate(since.getUTCDate() - 26 * 7 - 7)
  const counts = await habitCountsSince(isoDay(since), owner)

  return (
    <>
      <PageHead title="Habits" standfirst={`Check off what you did in the last ${DAYS} days; the grid below covers 26 weeks.`} />
      {habits.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-8 text-muted-foreground">
          No habits yet. Create one under Everything, in Habits.
        </p>
      ) : (
        <div className="grid gap-6">
          <Card className="p-6">
            <HabitGrid counts={counts} habits={habits.length} today={today} />
          </Card>
          <Card className="py-2">
            <Table>
              <TableCaption className="sr-only">Last {DAYS} days</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Date</TableHead>
                  {habits.map((h) => (
                    <TableHead key={h.slug} className="text-center">
                      {h.data.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {days.map((d) => (
                  <TableRow key={d}>
                    <TableHead scope="row" className="pl-4 font-normal text-foreground tabular-nums">
                      {d}
                    </TableHead>
                    {habits.map((h) => (
                      <TableCell key={h.slug} className="text-center">
                        <HabitToggle date={d} habit={h.slug} done={done.has(`${d}|${h.slug}`)} label={`${h.data.name} on ${d}`} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </div>
      )}
    </>
  )
}
