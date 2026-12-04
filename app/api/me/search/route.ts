import { NextResponse } from 'next/server'
import { getOwner } from '@/lib/auth/server'
import { ME } from '@/lib/me-nav'
import { ownerSearch } from '@/lib/search'

// GET /api/me/search?q=...: tìm trong MỌI mục (kể cả riêng tư) cho chủ sổ tay. Khách nhận 404, không lộ gì.
export async function GET(req: Request) {
  const owner = await getOwner()
  if (!owner) return new NextResponse(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
  const q = new URL(req.url).searchParams.get('q') ?? ''
  const hits = await ownerSearch(q, owner)
  return NextResponse.json(
    { hits: hits.map((h) => ({ ...h, href: `${ME}/${h.collection}/${h.slug}` })) },
    { headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' } },
  )
}
