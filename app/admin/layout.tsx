import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { SignOutButton } from '@/components/admin/AuthButtons'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin · Stephanos' },
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: LayoutProps<'/admin'>) {
  return (
    <div>
      <nav aria-label="Quản trị" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
        <strong>Admin</strong>
        <Link href="/admin">Tổng quan</Link>
        <Link href="/admin/profile">Hồ sơ</Link>
        <Link href="/admin/roadmap">Roadmap</Link>
        <Link href="/admin/habit-log">Log thói quen</Link>
        <Link href="/admin/files">File</Link>
        <SignOutButton />
      </nav>
      {/* Trang admin đọc session (request-time) nên phải nằm trong Suspense khi bật Cache Components. */}
      <Suspense fallback={<p>Đang tải…</p>}>{children}</Suspense>
    </div>
  )
}
