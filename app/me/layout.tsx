import type { Metadata } from 'next'
import { Suspense } from 'react'
import { PanelsSkeleton } from '@/components/Skeletons'
import { MeNav } from '@/components/me/MeNav'

// SỔ TAY RIÊNG (/me): chỗ đọc và ghi mọi thứ của chủ sổ tay, kể cả nội dung riêng tư.
// Khác /admin (quản trị nội dung public). Mọi trang con gọi requireOwner(); proxy.ts chặn sớm khi chưa đăng nhập.
// Bố cục như trang public (khổ rộng, không menu dọc) + thanh tab: đây là chỗ để DÙNG, không phải để quản trị.

export const metadata: Metadata = {
  title: { default: 'Sổ tay của tôi', template: '%s · Sổ tay của tôi' },
  robots: { index: false, follow: false },
}

export default function MeLayout({ children }: LayoutProps<'/me'>) {
  return (
    <div className="container-page pt-4 pb-(--section-gap-s)">
      <MeNav />
      <div className="pt-10">
        {/* Trang /me đọc session (request-time) nên phải nằm trong Suspense khi bật Cache Components. */}
        <Suspense fallback={<PanelsSkeleton crumbs={false} />}>{children}</Suspense>
      </div>
    </div>
  )
}
