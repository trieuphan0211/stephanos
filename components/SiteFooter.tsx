import Link from 'next/link'
import type { Route } from 'next'
import { Laurel } from '@/components/Laurel'
import { publicSections } from '@/lib/sections'

/** Cuối trang: khối colophon, ý nghĩa cái tên và vài liên kết thật. */
export function SiteFooter() {
  const about = publicSections().includes('about')
  return (
    <footer className="border-t border-rule-2 bg-paper-2 pt-2xl pb-3xl">
      <div className="container-page grid grid-cols-1 items-start gap-xl lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-(--gap-columns)">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-md">
          <Laurel size={40} className="text-accent" />
          <p className="max-w-[54ch] text-ink-2">
            <strong className="text-ink">Stephanos</strong> (στέφανος): vòng nguyệt quế trong tiếng Hy Lạp. Sổ tay của Phan
            Ngọc Triệu.
          </p>
        </div>
        <ul className="face-label flex flex-wrap gap-lg lg:justify-end">
          <li>
            <Link href={'/tags' as Route} className="text-ink focus-visible:outline-offset-4">
              Tags
            </Link>
          </li>
          {about && (
            <li>
              <Link href={'/about' as Route} className="text-ink focus-visible:outline-offset-4">
                Hồ sơ
              </Link>
            </li>
          )}
        </ul>
      </div>
    </footer>
  )
}
