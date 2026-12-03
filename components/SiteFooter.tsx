import Link from 'next/link'
import type { Route } from 'next'
import { Mark } from '@/components/Mark'
import { publicSections } from '@/lib/sections'

/** Cuối trang: vòng nguyệt quế, một câu về cái tên và vài liên kết thật. Gọn, không lấn trang ngắn. */
export function SiteFooter() {
  const about = publicSections().includes('about')
  return (
    <footer className="border-t border-rule bg-paper-2 py-xl">
      <div className="container-page flex flex-wrap items-center justify-between gap-x-xl gap-y-lg">
        <div className="flex items-center gap-md">
          <Mark size={44} className="shrink-0 text-ink" />
          <p className="grid gap-2xs">
            <span className="face-display text-lg leading-tight text-ink">Stephanos, tiếng Hy Lạp là vòng nguyệt quế.</span>
            <span className="text-sm text-muted">Sổ tay của Phan Ngọc Triệu.</span>
          </p>
        </div>
        <ul className="flex flex-wrap gap-lg">
          <li>
            <Link href={'/tags' as Route} className="text-ink-2 focus-visible:outline-offset-4">
              Tags
            </Link>
          </li>
          {about && (
            <li>
              <Link href={'/about' as Route} className="text-ink-2 focus-visible:outline-offset-4">
                Hồ sơ
              </Link>
            </li>
          )}
        </ul>
      </div>
    </footer>
  )
}
