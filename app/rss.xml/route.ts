import { cacheTag } from 'next/cache'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site'
import { getVisible, isCollectionPublic } from '@/lib/visibility'

// RSS 2.0 của blog (bài viết và TIL CÔNG KHAI). Có cache theo tag: admin lưu bài thì feed tự làm mới.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

async function feed(): Promise<string> {
  'use cache'
  cacheTag('entries', 'entries:blog')
  const posts = isCollectionPublic('blog') ? (await getVisible('blog', 'public')).slice(0, 50) : []
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.slug}`
      return `    <item>
      <title>${esc(p.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${new Date(`${p.data.pubDate}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${esc(p.data.description)}</description>
${p.tags.map((t) => `      <category>${esc(t)}</category>`).join('\n')}
    </item>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${SITE_NAME}</title>
    <link>${SITE_URL}</link>
    <description>${esc(SITE_DESCRIPTION)}</description>
    <language>vi</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`
}

export async function GET() {
  return new Response(await feed(), { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
