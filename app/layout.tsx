import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionNav } from '@/components/SectionNav'
import './styles/globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Stephanos', template: '%s · Stephanos' },
  description: 'Stephanos, sổ tay của Phan Ngọc Triệu: công việc, học thuật và cuộc sống.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <a href="#main" className="visually-hidden">
          Bỏ qua menu
        </a>
        <header className="container" style={{ paddingBlock: 'var(--space-4)' }}>
          <p style={{ margin: '0 0 var(--space-3)' }}>
            <Link href="/" style={{ fontWeight: 700, fontSize: '1.25rem' }}>
              Stephanos
            </Link>
          </p>
          {/* GĐ3 sẽ đổi sang menu theo người xem (owner thấy mục 🔒) */}
          <SectionNav viewer="public" />
        </header>
        <main id="main" className="container">
          {children}
        </main>
        <footer className="container muted" style={{ paddingBlock: 'var(--space-5)' }}>
          <small>Stephanos, sổ tay của Phan Ngọc Triệu</small>
        </footer>
      </body>
    </html>
  )
}
