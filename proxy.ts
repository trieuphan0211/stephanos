import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'
import { hasDetail } from '@/lib/entry-href'
import { publicIndex } from '@/lib/public-index'
import { isCollectionName } from '@/lib/schemas/collections'
import { publicSections } from '@/lib/sections'
import { isCollectionPublic } from '@/lib/visibility-core'

// Proxy làm 2 việc, đều chạy TRƯỚC khi trang bắt đầu stream:
// 1. /admin và /me (sổ tay riêng): kiểm tra LẠC QUAN (có cookie phiên không) để chuyển hướng sớm.
//    Kiểm tra THẬT nằm ở requireOwner() trong từng trang/Server Action.
// 2. Trả 404 THẬT cho nội dung không công khai. Với Cache Components, trang gửi khung (200) trước
//    rồi mới chạy notFound(), nên phải chặn ở đây. Trang vẫn tự kiểm tra (lớp thứ hai).

// Các route cấp đầu không phải collection. Thêm route mới ở app/ thì phải thêm tên vào đây.
const KNOWN_ROOTS = new Set(['tags', 'year', 'about', 'life', 'roadmap', 'search', 'login', 'apple-icon'])

const notFound = (request: NextRequest) =>
  NextResponse.rewrite(new URL('/_not-found', request.url), {
    status: 404,
    headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
  })

const decode = (s: string) => {
  try {
    return decodeURIComponent(s)
  } catch {
    return s
  }
}

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname

  const ownerArea = ['/admin', '/me'].find((p) => path === p || path.startsWith(`${p}/`))
  if (ownerArea) {
    if (!getSessionCookie(request)) {
      const url = new URL('/login', request.url)
      url.searchParams.set('next', path)
      return NextResponse.redirect(url)
    }
    const res = NextResponse.next()
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }

  const segs = path.split('/').filter(Boolean).map(decode)
  const [first, second, third] = segs

  // Trang bị ẩn ở /admin/pages (collection hoặc trang tĩnh như /roadmap, /about): 404 thật cho khách.
  if (first && (await publicIndex()).hidden.has(first)) return notFound(request)

  if (first && isCollectionName(first)) {
    // Đoạn thứ 3 chỉ được là ảnh chia sẻ của entry (opengraph-image, Next có thể thêm hậu tố).
    const ogImage = segs.length === 3 && third!.startsWith('opengraph-image')
    if (!isCollectionPublic(first) || (segs.length > 2 && !ogImage)) return notFound(request)
    if (second !== undefined && !(await publicIndex()).entries.has(`${first}/${second}`)) return notFound(request)
    // Collection không có trang chi tiết: chuyển về đúng mục trong trang danh sách.
    if (second !== undefined && !hasDetail(first)) {
      const url = new URL(`/${first}`, request.url)
      url.hash = second
      return NextResponse.redirect(url, 308)
    }
  } else if (first === 'tags' && second !== undefined) {
    if (segs.length > 2 || !(await publicIndex()).tags.has(second)) return notFound(request)
  } else if (first === 'year') {
    if (segs.length !== 2 || !(await publicIndex()).years.has(second!)) return notFound(request)
  } else if (first && !KNOWN_ROOTS.has(first) && !first.startsWith('_') && !first.includes('.') && !first.startsWith('opengraph-image')) {
    // Đường dẫn cấp đầu không thuộc route nào → 404 thật ngay (không để trang gửi khung 200 trước).
    return notFound(request)
  } else if ((first === 'life' && !publicSections().includes('life')) || (first === 'roadmap' && !publicSections().includes('work'))) {
    return notFound(request)
  }
  return NextResponse.next()
}

export const config = {
  // Theo mẫu trong tài liệu Next: bỏ qua API, file tĩnh, tối ưu ảnh và file metadata.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|icon.svg|apple-icon|sitemap.xml|robots.txt|rss.xml).*)'],
}
