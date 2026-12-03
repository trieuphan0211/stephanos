import Link from 'next/link'
import type { Route } from 'next'
import { Badge } from '@/components/Badge'
import { navFor, SECTION_LABEL, SECTIONS, type Viewer } from '@/lib/sections'

/** Mục lục 3 khu vực, ba cột mở bằng kẻ mực đậm. Server Component: lọc theo người xem ở server. */
export function SectionNav({ viewer = 'public' }: { viewer?: Viewer }) {
  const nav = navFor(viewer)
  return (
    <nav aria-label="Mục lục" className="grid grid-cols-1 gap-lg lg:grid-cols-3 lg:gap-x-(--gap-columns) lg:gap-y-xl">
      {SECTIONS.filter((s) => nav[s].length > 0).map((section) => (
        <div key={section} className="min-w-0 border-t-4 border-ink pt-md">
          <h2 className="mb-sm max-w-none text-xl">{SECTION_LABEL[section]}</h2>
          <ul className="grid">
            {nav[section].map((item) => (
              <li key={item.href} className="flex items-baseline gap-xs border-b border-rule">
                <Link href={item.href as Route} className="no-underline-link block min-w-0 flex-1 py-xs text-md whitespace-nowrap text-ink">
                  {item.label}
                </Link>
                {item.private && <Badge tone="private">riêng tư</Badge>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
