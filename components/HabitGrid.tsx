import { isoDay } from '@/lib/habits'
import { cn } from '@/lib/utils'

// Lưới thói quen kiểu GitHub contribution: mỗi cột một tuần (thứ Hai ở trên), mỗi ô một ngày.
// Đậm hơn = làm được nhiều thói quen hơn trong ngày. Server Component, không cần JS.
// Chỉ owner thấy: nơi gọi phải có OwnerSession (dữ liệu habits luôn private).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun']

/** Bậc màu 0–4 theo tỉ lệ thói quen đã làm trong ngày. */
const LEVEL = ['bg-muted', 'bg-brand/30', 'bg-brand/55', 'bg-brand/80', 'bg-brand']

function levelOf(count: number, habits: number): number {
  if (count <= 0 || habits <= 0) return 0
  return Math.max(1, Math.min(4, Math.ceil((count / habits) * 4)))
}

export function HabitGrid({ counts, habits, today, weeks = 26 }: { counts: Record<string, number>; habits: number; today: Date; weeks?: number }) {
  // Ngày đầu: thứ Hai của tuần (weeks - 1) tuần trước.
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
  const mondayOffset = (end.getUTCDay() + 6) % 7
  const start = new Date(end)
  start.setUTCDate(end.getUTCDate() - mondayOffset - (weeks - 1) * 7)

  const cols: { day: string; count: number; future: boolean }[][] = []
  let active = 0
  for (let w = 0; w < weeks; w++) {
    const col = []
    for (let d = 0; d < 7; d++) {
      const day = new Date(start)
      day.setUTCDate(start.getUTCDate() + w * 7 + d)
      const key = isoDay(day)
      const count = counts[key] ?? 0
      const future = day > end
      if (!future && count > 0) active++
      col.push({ day: key, count, future })
    }
    cols.push(col)
  }
  const months = cols.map((col, i) => {
    const m = col[0]!.day.slice(5, 7)
    const prev = i > 0 ? cols[i - 1]![0]!.day.slice(5, 7) : null
    return m !== prev ? MONTHS[Number(m) - 1]! : ''
  })

  return (
    <figure className="grid gap-3">
      <div className="overflow-x-auto pb-1">
        <div className="inline-grid grid-cols-[auto_1fr] gap-x-2 text-xs text-muted-foreground">
          <span />
          <div className="grid auto-cols-[0.75rem] grid-flow-col gap-[3px]" aria-hidden="true">
            {months.map((m, i) => (
              <span key={i} className="h-4 overflow-visible whitespace-nowrap">
                {m}
              </span>
            ))}
          </div>
          <div className="grid grid-rows-7 gap-[3px]" aria-hidden="true">
            {WEEKDAYS.map((d, i) => (
              <span key={i} className="h-3 leading-3">
                {d}
              </span>
            ))}
          </div>
          {/* Lưới chỉ để nhìn; trình đọc màn hình nhận câu tóm tắt ở figcaption (chi tiết từng ngày ở bảng /me/habit-log). */}
          <ol className="grid grid-flow-col grid-rows-7 gap-[3px]" aria-hidden="true">
            {cols.flat().map((c) => (
              <li
                key={c.day}
                title={c.future ? undefined : `${c.day}: ${c.count}/${habits} habits`}
                className={cn('size-3 rounded-[3px]', c.future ? 'bg-transparent' : LEVEL[levelOf(c.count, habits)])}
              />
            ))}
          </ol>
        </div>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <span>
          {active} days with at least one habit done in {weeks} weeks.
        </span>
        <span className="flex items-center gap-1.5 text-xs" aria-hidden="true">
          Less
          {LEVEL.map((l) => (
            <span key={l} className={cn('size-3 rounded-[3px]', l)} />
          ))}
          More
        </span>
      </figcaption>
    </figure>
  )
}
