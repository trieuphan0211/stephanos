'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'

export type AdminNavGroup = { label: string; items: { href: string; label: string; private?: boolean }[] }

/**
 * Điều hướng admin: mục đang mở được đánh dấu bằng aria-current và vạch ngọc bích bên trái.
 * usePathname() phải nằm trong Suspense (Cache Components); lúc chờ thì hiện menu chưa đánh dấu.
 */
export function AdminNav({ groups }: { groups: AdminNavGroup[] }) {
  return (
    <Suspense fallback={<NavList groups={groups} pathname={null} />}>
      <CurrentNav groups={groups} />
    </Suspense>
  )
}

function CurrentNav({ groups }: { groups: AdminNavGroup[] }) {
  return <NavList groups={groups} pathname={usePathname()} />
}

function NavList({ groups, pathname }: { groups: AdminNavGroup[]; pathname: string | null }) {
  const isCurrent = (href: string) =>
    pathname !== null && (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`))
  return (
    <nav aria-label="Quản trị" className="grid gap-lg">
      {groups.map((g) => (
        <div key={g.label}>
          <p className="face-label mb-2xs text-sm text-muted-foreground">
            {g.label}
          </p>
          <ul className="grid">
            {g.items.map((i) => (
              <li key={i.href}>
                <Link
                  href={i.href as Route}
                  aria-current={isCurrent(i.href) ? 'page' : undefined}
                  className="flex min-h-9 items-center justify-between gap-xs border-l-2 border-transparent py-2xs pl-sm text-ink no-underline transition-colors duration-(--dur-short) hover:bg-paper-3 aria-[current=page]:border-brand aria-[current=page]:bg-paper-3 aria-[current=page]:font-semibold"
                >
                  <span className="min-w-0 truncate">{i.label}</span>
                  {i.private && <span className="pr-xs text-xs text-muted-foreground">riêng tư</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
