import { Suspense } from 'react'
import { DesktopNav } from '@/components/nav/DesktopNav'
import { MobileNav } from '@/components/nav/MobileNav'
import { OwnerLink } from '@/components/OwnerLink'
import type { NavGroup } from '@/components/nav/types'
import { SearchBox } from '@/components/SearchBox'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Wordmark } from '@/components/Wordmark'
import { COLLECTION_INTRO } from '@/lib/collection-intro'
import { COLLECTION_NAMES } from '@/lib/schemas/collections'
import { publicNav } from '@/lib/public'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'

// Mô tả cho các trang không phải collection (collection lấy mô tả từ COLLECTION_INTRO).
const PAGE_DESC: Record<string, string> = {
  '/roadmap': 'My AI learning roadmap, each node linked to what I am studying.',
  '/life': 'Everything from the life section on one page.',
  '/about': 'Experience, education, skills and goals.',
}

/** Menu công khai: chỉ các mục khách được xem và đã có nội dung (publicNav), kèm mô tả ngắn. */
export async function publicNavGroups(): Promise<NavGroup[]> {
  const nav = await publicNav()
  return SECTIONS.filter((s) => nav[s].length > 0).map((s) => ({
    key: s,
    label: SECTION_LABEL[s],
    links: nav[s].map((i) => {
      const c = COLLECTION_NAMES.find((n) => `/${n}` === i.href)
      return { href: i.href, label: i.label, desc: c ? COLLECTION_INTRO[c] : PAGE_DESC[i.href] }
    }),
  }))
}

/** Đầu trang: dính trên cùng, nền đặc, logo trái; menu, nút sáng/tối và menu mobile bên phải. */
export async function SiteHeader() {
  const groups = await publicNavGroups()
  return (
    <header className="sticky top-0 z-(--z-sticky-nav) border-b border-border bg-background">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Wordmark />
        <div className="flex items-center gap-1">
          <DesktopNav groups={groups} />
          <SearchBox />
          <Suspense fallback={null}>
            <OwnerLink />
          </Suspense>
          <ThemeToggle />
          <MobileNav groups={groups} />
        </div>
      </div>
    </header>
  )
}
