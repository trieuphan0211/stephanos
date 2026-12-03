import type { Metadata, Viewport } from 'next'
import { Mona_Sans, Newsreader } from 'next/font/google'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import './styles/globals.css'

// Font theme Midnight: Mona Sans (tiêu đề rộng wdth 125 nét 300, giao diện ở độ rộng thường) và
// Newsreader (văn bản bài viết, chất học thuật). Cả hai có bộ chữ tiếng Việt; next/font tự host.
const mona = Mona_Sans({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  axes: ['wdth'],
  variable: '--font-mona',
  display: 'swap',
})
const newsreader = Newsreader({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-newsreader',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Stephanos', template: '%s · Stephanos' },
  description: 'Stephanos, sổ tay của Phan Ngọc Triệu: công việc, học thuật và cuộc sống.',
}

export const viewport: Viewport = {
  // Nền xanh đêm của theme (giá trị hex tương ứng --color-paper; thẻ meta không đọc được biến CSS).
  themeColor: '#070d24',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${mona.variable} ${newsreader.variable} overflow-x-clip`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <a href="#main" className="skip">
          Bỏ qua menu
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
