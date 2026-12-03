import Link from 'next/link'
import type { Route } from 'next'
import { Mark } from '@/components/Mark'
import { publicSections } from '@/lib/sections'

/** Cuối trang: một câu về cái tên và vài liên kết thật, trên mặt nổi một bậc sáng. */
export function SiteFooter() {
  const about = publicSections().includes('about')
  return (
    <footer className="bg-paper-2 pt-2xl pb-3xl">
      <div className="container-page grid grid-cols-1 items-end gap-xl lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-x-(--gap-columns)">
        <div className="grid justify-items-start gap-md">
          <Mark size={56} className="text-ink" />
          <p className="face-display max-w-[24ch] text-2xl leading-[1.15] text-ink">
            Stephanos, tiếng Hy Lạp là vòng nguyệt quế.
          </p>
          <p className="text-muted">Sổ tay của Phan Ngọc Triệu.</p>
        </div>
        <ul className="flex flex-wrap gap-lg lg:justify-end">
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
