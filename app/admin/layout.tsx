import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminNav, type AdminNavGroup } from '@/components/admin/AdminNav'
import { SignOutButton } from '@/components/admin/AuthButtons'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin · Stephanos' },
  robots: { index: false, follow: false },
}

// Menu admin là dữ liệu tĩnh (không đọc session), nên layout không cần Suspense cho phần này.
const GROUPS: AdminNavGroup[] = [
  {
    label: 'Quản trị',
    items: [
      { href: '/admin', label: 'Tổng quan' },
      { href: '/admin/profile', label: 'Hồ sơ' },
      { href: '/admin/roadmap', label: 'Roadmap' },
      { href: '/admin/habit-log', label: 'Log thói quen', private: true },
      { href: '/admin/files', label: 'File' },
    ],
  },
  ...SECTIONS.map((s) => ({
    label: SECTION_LABEL[s],
    items: COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === s).map((c) => ({
      href: `/admin/${c}`,
      label: COLLECTIONS[c].label,
      private: COLLECTIONS[c].alwaysPrivate,
    })),
  })),
]

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div className="admin container-page grid grid-cols-1 gap-xl pt-xl pb-3xl lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-2xl">
      <aside className="min-w-0">
        {/* Màn hình nhỏ: menu gập trong <details>. Màn hình lớn: sidebar cố định. */}
        <details className="border-y border-rule-2 lg:hidden">
          <summary className="flex min-h-11 cursor-pointer items-center text-ink">Menu quản trị</summary>
          <div className="pt-sm pb-lg">
            <AdminNav groups={GROUPS} />
          </div>
        </details>
        <div className="hidden lg:sticky lg:top-lg lg:grid lg:gap-lg">
          <AdminNav groups={GROUPS} />
          <div>
            <SignOutButton />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        {/* Trang admin đọc session (request-time) nên phải nằm trong Suspense khi bật Cache Components. */}
        <Suspense fallback={<p className="text-muted-foreground">Đang tải…</p>}>{children}</Suspense>
        <div className="mt-2xl lg:hidden">
          <SignOutButton />
        </div>
      </div>
    </div>
  )
}
