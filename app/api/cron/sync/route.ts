import { timingSafeEqual } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import { NextResponse } from 'next/server'
import { syncFromStorage } from '@/lib/admin/sync'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'

/**
 * Vercel Cron (hằng ngày): đồng bộ storage → DB. Cũng giữ project Supabase gói free không bị tạm dừng.
 * Bảo vệ bằng header `Authorization: Bearer <CRON_SECRET>` (Vercel tự gửi khi đặt biến CRON_SECRET).
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return new NextResponse('Cron chưa được cấu hình', { status: 503 })
  const got = Buffer.from(req.headers.get('authorization') ?? '')
  const want = Buffer.from(`Bearer ${secret}`)
  if (got.length !== want.length || !timingSafeEqual(got, want)) return new NextResponse('Unauthorized', { status: 401 })

  const report = await syncFromStorage()
  revalidateTag('entries', 'max')
  for (const c of COLLECTION_NAMES) revalidateTag(`entries:${c}`, 'max')
  return NextResponse.json(
    {
      updated: report.updated.length,
      created: report.created.length,
      missing: report.missing.length,
      errors: report.errors.length,
    },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
