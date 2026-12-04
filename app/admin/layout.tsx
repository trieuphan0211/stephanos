import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PanelsSkeleton } from '@/components/Skeletons'
import { AdminMobileNav, AdminNav, type AdminNavGroup } from '@/components/admin/AdminNav'
import { Card } from '@/components/ui/card'
import { SignOutButton } from '@/components/admin/AuthButtons'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin · Stephanos' },
  robots: { index: false, follow: false },
}

// Menu admin là dữ liệu tĩnh (không đọc session), nên layout không cần Suspense cho phần này.
// Admin chỉ quản trị nội dung CÓ THỂ công khai: collection luôn riêng tư và log thói quen nằm ở sổ tay riêng (/me).
const GROUPS: AdminNavGroup[] = [
  {
    label: 'Quản trị',
    items: [
      { href: '/admin', label: 'Tổng quan' },
      { href: '/admin/pages', label: 'Trang hiển thị' },
      { href: '/admin/profile', label: 'Hồ sơ' },
      { href: '/admin/roadmap', label: 'Roadmap' },
      { href: '/admin/files', label: 'File' },
      { href: '/me', label: 'Sổ tay của tôi' },
    ],
  },
  ...SECTIONS.map((s) => ({
    label: SECTION_LABEL[s],
    items: COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === s && !COLLECTIONS[c].alwaysPrivate).map((c) => ({
      href: `/admin/${c}`,
      label: COLLECTIONS[c].label,
    })),
  })),
]

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="container-page grid grid-cols-1 gap-6 pt-8 pb-24 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <aside className="min-w-0">
        <AdminMobileNav groups={GROUPS} footer={<SignOutButton className="justify-start" />} />
        <Card className="hidden gap-4 px-2 py-4 lg:sticky lg:top-24 lg:grid lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
          <AdminNav groups={GROUPS} />
          <div className="border-t border-border px-1 pt-3">
            <SignOutButton className="w-full justify-start" />
          </div>
        </Card>
      </aside>
      <div className="min-w-0">
        {/* Trang admin đọc session (request-time) nên phải nằm trong Suspense khi bật Cache Components. */}
        <Suspense fallback={<PanelsSkeleton crumbs={false} />}>{children}</Suspense>
      </div>
    </div>
  )
}
