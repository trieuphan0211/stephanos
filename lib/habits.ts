import 'server-only'
import { gte } from 'drizzle-orm'
import { db } from '@/db'
import { habitLogs } from '@/db/schema'
import type { OwnerSession } from '@/lib/auth/owner'

// (Owner) Log thói quen. Habits luôn private: KHÔNG cache, bắt buộc có OwnerSession.

/** Số thói quen đã làm theo ngày, từ `since` (yyyy-mm-dd) tới nay. */
export async function habitCountsSince(since: string, _owner: OwnerSession): Promise<Record<string, number>> {
  const rows = await db.select().from(habitLogs).where(gte(habitLogs.date, since))
  const out: Record<string, number> = {}
  for (const r of rows) out[r.date] = (out[r.date] ?? 0) + 1
  return out
}

/** Ngày yyyy-mm-dd theo giờ máy chủ (dùng UTC để ổn định giữa máy dev và Vercel). */
export const isoDay = (d: Date) => d.toISOString().slice(0, 10)
