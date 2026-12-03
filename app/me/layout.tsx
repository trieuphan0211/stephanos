import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AdminMobileNav, AdminNav, type AdminNavGroup } from '@/components/admin/AdminNav'
import { SignOutButton } from '@/components/admin/AuthButtons'
import { Card } from '@/components/ui/card'
import { ME } from '@/lib/me-nav'
import { COLLECTION_NAMES, COLLECTIONS } from '@/lib/schemas/collections'
import { SECTION_LABEL, SECTIONS } from '@/lib/sections'

// SỔ TAY RIÊNG (/me): chỗ đọc và ghi mọi thứ của chủ sổ tay, kể cả nội dung riêng tư.
// Khác /admin (quản trị nội dung public). Mọi trang con gọi requireOwner(); proxy.ts chặn sớm khi chưa đăng nhập.

export const metadata: Metadata = {
  title: { default: 'Sổ tay của tôi', template: '%s · Sổ tay của tôi' },
  robots: { index: false, follow: false },
}

const LABEL = 'Sổ tay của tôi'

// Menu tĩnh (không đọc session): đủ mọi collection, kể cả 5 collection luôn riêng tư.
const GROUPS: AdminNavGroup[] = [
  {
    label: 'Sổ tay',
    items: [
      { href: ME, label: 'Gần đây' },
      { href: '/admin', label: 'Quản trị trang public' },
    ],
  },
  ...SECTIONS.map((s) => ({
    label: SECTION_LABEL[s],
    items: COLLECTION_NAMES.filter((c) => COLLECTIONS[c].section === s).map((c) => ({
      href: `${ME}/${c}`,
      label: COLLECTIONS[c].label,
      private: COLLECTIONS[c].alwaysPrivate,
    })),
  })),
]

export default function MeLayout({ children }: LayoutProps<'/me'>) {
  return (
    <div className="container-page grid grid-cols-1 gap-6 pt-8 pb-24 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <aside className="min-w-0">
        <AdminMobileNav groups={GROUPS} root={ME} label={LABEL} footer={<SignOutButton className="justify-start" />} />
        <Card className="hidden gap-4 px-2 py-4 lg:sticky lg:top-24 lg:grid lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
          <AdminNav groups={GROUPS} root={ME} label={LABEL} />
          <div className="border-t border-border px-1 pt-3">
            <SignOutButton className="w-full justify-start" />
          </div>
        </Card>
      </aside>
      <div className="min-w-0">
        {/* Trang /me đọc session (request-time) nên phải nằm trong Suspense khi bật Cache Components. */}
        <Suspense fallback={<p className="text-muted-foreground">Đang tải…</p>}>{children}</Suspense>
      </div>
    </div>
  )
}
