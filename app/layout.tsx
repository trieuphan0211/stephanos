import type { Metadata, Viewport } from 'next'
import { Mona_Sans, Newsreader } from 'next/font/google'
import { SiteFooter } from '@/components/SiteFooter'
import { SiteHeader } from '@/components/SiteHeader'
import { ThemeProvider } from '@/components/ThemeProvider'
import { TooltipProvider } from '@/components/ui/tooltip'
import './styles/globals.css'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

// Font: Mona Sans (giao diện, tiêu đề) và Newsreader (văn bản bài viết, chất học thuật).
// Cả hai có bộ chữ tiếng Việt; next/font tự host, không gọi Google lúc chạy.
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
  description: "Stephanos, Phan Ngoc Trieu's notebook: work, research and life.",
  alternates: { types: { 'application/rss+xml': [{ url: '/rss.xml', title: 'Stephanos: blog' }] } },
  openGraph: { siteName: 'Stephanos', locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  // Màu thanh trình duyệt theo nền (hex tương ứng --background; thẻ meta không đọc được biến CSS).
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f9fafc' },
    { media: '(prefers-color-scheme: dark)', color: '#070d24' },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: next-themes gắn class "dark" trước khi React hydrate.
    <html lang="en" suppressHydrationWarning className={`${mona.variable} ${newsreader.variable} overflow-x-clip`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <ThemeProvider>
          <TooltipProvider>
            <a href="#main" className="skip">
              Skip to content
            </a>
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
              <Analytics />
              <SpeedInsights />
            </main>
            <SiteFooter />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
