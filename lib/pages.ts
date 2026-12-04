import { cacheTag } from 'next/cache'
import { db } from '@/db'
import { hiddenPages } from '@/db/schema'
import { isCollectionName } from '@/lib/schemas/collections'
import { NAV, publicSections, type NavItem } from '@/lib/sections'

// Trang public nào đang hiện cho khách. Hai lớp, lớp nào tắt cũng là ẩn:
//  1. NEXT_PUBLIC_SECTIONS (env, lúc deploy): tắt cả một khu vực.
//  2. Bảng hidden_pages (bật/tắt ở /admin/pages): tắt từng trang.
// Collection luôn riêng tư không nằm trong danh sách (khách không bao giờ thấy).

/** Các trang khách có thể thấy: mục menu không riêng tư. Khóa = đoạn đầu URL. */
export const PUBLIC_PAGES: (NavItem & { key: string; isCollection: boolean })[] = NAV.filter((i) => !i.private).map((i) => {
  const key = i.href.slice(1)
  return { ...i, key, isCollection: isCollectionName(key) }
})

const KEYS = new Set(PUBLIC_PAGES.map((p) => p.key))
export const isPageKey = (k: string) => KEYS.has(k)

/** Khóa các trang đang bị ẩn ở /admin/pages. Có cache, xóa bằng updateTag('pages') khi bật/tắt. */
export async function hiddenPageKeys(): Promise<string[]> {
  'use cache'
  cacheTag('pages')
  const rows = await db.select({ page: hiddenPages.page }).from(hiddenPages)
  return rows.map((r) => r.page)
}

/** Trang có đang hiện cho khách không (cả khu vực trong env lẫn công tắc ở admin). */
export async function isPageShown(key: string): Promise<boolean> {
  const page = PUBLIC_PAGES.find((p) => p.key === key)
  if (!page || !publicSections().includes(page.section)) return false
  return !(await hiddenPageKeys()).includes(key)
}
