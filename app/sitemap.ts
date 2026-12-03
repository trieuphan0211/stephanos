import type { MetadataRoute } from 'next'
import { publicSitemapEntries, publicTags, publicYears } from '@/lib/public'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'
import { publicSections } from '@/lib/sections'
import { SITE_URL } from '@/lib/site'
import { isCollectionPublic } from '@/lib/visibility'
import { hasDetail } from '@/lib/entry-href'

// Sitemap: chỉ đường dẫn CÔNG KHAI (cùng quy tắc publicEntryWhere với các trang).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, tags, years] = await Promise.all([publicSitemapEntries(), publicTags(), publicYears()])
  const sections = publicSections()
  const pages = [
    '/',
    ...(sections.includes('about') ? ['/about'] : []),
    ...(sections.includes('work') ? ['/roadmap'] : []),
    ...(sections.includes('life') ? ['/life'] : []),
    '/tags',
    ...COLLECTION_NAMES.filter(isCollectionPublic).map((c) => `/${c}`),
    ...years.map((y) => `/year/${y}`),
    ...tags.map((t) => `/tags/${encodeURIComponent(t.tag)}`),
  ]
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p === '/' ? '' : p}` })),
    // Collection không có trang chi tiết (quotes, bookmarks...) không có URL riêng trong sitemap.
    ...entries.filter((e) => hasDetail(e.collection)).map((e) => ({ url: `${SITE_URL}/${e.collection}/${e.slug}`, lastModified: e.updatedAt })),
  ]
}
