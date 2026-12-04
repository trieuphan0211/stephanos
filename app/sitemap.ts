import type { MetadataRoute } from 'next'
import { publicSitemapEntries, publicTags, publicYears } from '@/lib/public'
import { publicSections } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'
import { hiddenPageKeys, PUBLIC_PAGES } from '@/lib/pages'
import { hasDetail } from '@/lib/entry-href'

// Sitemap: chỉ đường dẫn CÔNG KHAI (cùng quy tắc publicEntryWhere với các trang).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, tags, years, hidden] = await Promise.all([publicSitemapEntries(), publicTags(), publicYears(), hiddenPageKeys()])
  const sections = publicSections()
  // Trang trong menu: khu vực đang bật (env) và không bị ẩn ở /admin/pages.
  const shown = PUBLIC_PAGES.filter((p) => sections.includes(p.section) && !hidden.includes(p.key)).map((p) => p.href)
  const pages = ['/', '/tags', ...shown, ...years.map((y) => `/year/${y}`), ...tags.map((t) => `/tags/${encodeURIComponent(t.tag)}`)]
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p === '/' ? '' : p}` })),
    // Collection không có trang chi tiết (quotes, bookmarks...) không có URL riêng trong sitemap.
    ...entries.filter((e) => hasDetail(e.collection)).map((e) => ({ url: `${SITE_URL}/${e.collection}/${e.slug}`, lastModified: e.updatedAt })),
  ]
}
