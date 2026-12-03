import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/db'
import { files } from '@/db/schema'
import { getOwner } from '@/lib/auth/server'
import { fileStore } from '@/lib/storage'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const notFound = () => new NextResponse('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } })

/**
 * Mở file theo id. File private: chỉ owner, cấp link có hạn 5 phút rồi chuyển hướng.
 * Khách gọi file private nhận 404 (không tiết lộ file có tồn tại).
 */
export async function GET(_req: Request, ctx: RouteContext<'/api/files/[id]'>) {
  const { id } = await ctx.params
  if (!UUID.test(id)) return notFound()
  const f = await db.query.files.findFirst({ where: eq(files.id, id) })
  if (!f) return notFound()
  if (f.bucket === 'private' && !(await getOwner())) return notFound()
  const url = await fileStore().url(f.bucket, f.path, { expiresIn: 300 })
  const res = NextResponse.redirect(new URL(url, _req.url), 307)
  res.headers.set('Cache-Control', 'no-store')
  return res
}
