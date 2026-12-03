import { NextResponse } from 'next/server'
import { publicSearch } from '@/lib/search'
import { entryHref } from '@/lib/entry-href'

// GET /api/search?q=...: kết quả tìm kiếm CÔNG KHAI (dùng cho hộp tìm trên đầu trang).
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get('q') ?? ''
  const hits = await publicSearch(q)
  return NextResponse.json(
    { hits: hits.map((h) => ({ ...h, href: entryHref(h.collection, h.slug) })) },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } },
  )
}
