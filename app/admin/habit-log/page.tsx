import type { Metadata } from 'next'
import { gte } from 'drizzle-orm'
import { db } from '@/db'
import { habitLogs } from '@/db/schema'
import { HabitToggle } from '@/components/admin/HabitToggle'
import { requireOwner } from '@/lib/auth/server'
import { getVisible } from '@/lib/visibility'

export const metadata: Metadata = { title: 'Log thói quen' }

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
  const logs = await db.select().from(habitLogs).where(gte(habitLogs.date, days.at(-1)!))
  const done = new Set(logs.map((l) => `${l.date}|${l.habitSlug}`))

  return (
    <>
      <h1 className="mb-lg">Log thói quen</h1>
      {habits.length === 0 ? (
        <p>Chưa có thói quen nào. Tạo trong mục Thói quen.</p>
      ) : (
        <div className="overflow-x-auto">
          <table>
            <caption className="visually-hidden">{DAYS} ngày gần nhất</caption>
            <thead>
              <tr>
                <th scope="col">Ngày</th>
                {habits.map((h) => (
                  <th scope="col" key={h.slug}>
                    {h.data.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {days.map((d) => (
                <tr key={d}>
                  <th scope="row">{d}</th>
                  {habits.map((h) => (
                    <td key={h.slug} className="text-center">
                      <HabitToggle date={d} habit={h.slug} done={done.has(`${d}|${h.slug}`)} label={`${h.data.name} ngày ${d}`} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
