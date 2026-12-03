import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Source_Serif_4 } from 'next/font/google'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import './styles/globals.css'

// Font theme Editorial: Bricolage Grotesque (tiêu đề, nhãn; trục wdth để bóp hẹp) và
// Source Serif 4 (văn bản). Cả hai có bộ chữ tiếng Việt; next/font tự host, không gọi Google lúc chạy.
const display = Bricolage_Grotesque({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  axes: ['opsz', 'wdth'],
  variable: '--font-bricolage',
  display: 'swap',
})
const body = Source_Serif_4({
  subsets: ['latin', 'latin-ext', 'vietnamese'],
  axes: ['opsz'],
  style: ['normal', 'italic'],
  variable: '--font-source-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: { default: 'Stephanos', template: '%s · Stephanos' },
  description: 'Stephanos, sổ tay của Phan Ngọc Triệu: công việc, học thuật và cuộc sống.',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f7f5ef' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1714' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${display.variable} ${body.variable} overflow-x-clip`}>
      <body className="overflow-x-clip">
        <a href="#main" className="skip">
          Bỏ qua menu
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
