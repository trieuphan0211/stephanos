import Link from 'next/link'
import type { Route } from 'next'
import { navFor, SECTION_LABEL, SECTIONS, type Viewer } from '@/lib/sections'
import styles from './SectionNav.module.css'

/** Menu 3 khu vực. Server Component: danh sách mục được lọc theo người xem ở server. */
export function SectionNav({ viewer = 'public' }: { viewer?: Viewer }) {
  const nav = navFor(viewer)
  return (
    <nav aria-label="Điều hướng chính" className={styles.nav}>
      {SECTIONS.filter((s) => nav[s].length > 0).map((section) => (
        <div key={section} className={styles.group}>
          <h2 className={styles.heading}>{SECTION_LABEL[section]}</h2>
          <ul className={styles.list}>
            {nav[section].map((item) => (
              <li key={item.href}>
                <Link href={item.href as Route}>
                  {item.label}
                  {item.private && <span aria-label="riêng tư"> 🔒</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
