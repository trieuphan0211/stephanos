import 'server-only'
import type { EntrySummary } from '@/lib/entries/types'

// Chọn lọc dữ liệu cho các trang tổng quan (trang chủ, /life). Hàm thuần, nhận list PUBLIC đã cache.
// Không dùng ngày hiện tại (Cache Components prerender trang): "năm nay" = năm mới nhất có mục tiêu.

/** Mục tiêu của năm mới nhất (bỏ mục đã bỏ dở), đang làm lên trước. */
export function currentGoals(goals: EntrySummary<'goals'>[]): {
  year: string | null
  goals: EntrySummary<'goals'>[]
} {
  const years = goals.map((g) => g.data.period.slice(0, 4)).sort()
  const year = years.at(-1) ?? null
  const order = {
    'in-progress': 0,
    'not-started': 1,
    done: 2,
    dropped: 3,
  } as const
  const list = goals
    .filter((g) => g.data.period.startsWith(year ?? '') && g.data.status !== 'dropped')
    .sort((a, b) => order[a.data.status] - order[b.data.status])
  return { year, goals: list }
}

/** Trung bình tiến độ các kết quả then chốt (0–100), hoặc null nếu chưa có. */
export function goalProgress(g: EntrySummary<'goals'>): number | null {
  const krs = g.data.keyResults
  if (g.data.status === 'done') return 100
  return krs.length ? Math.round(krs.reduce((s, k) => s + k.progress, 0) / krs.length) : null
}

/** Sách đang đọc; nếu không có thì vài cuốn muốn đọc. */
export function booksNow(books: EntrySummary<'books'>[], limit = 4) {
  const reading = books.filter((b) => b.data.status === 'reading')
  return reading.length
    ? { label: 'Reading now', items: reading.slice(0, limit) }
    : {
        label: 'Up next',
        items: books.filter((b) => b.data.status === 'to-read').slice(0, limit),
      }
}
