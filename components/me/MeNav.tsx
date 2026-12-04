'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import { Suspense } from 'react'
import { ME } from '@/lib/me-nav'

// Thanh tab của sổ tay riêng: các việc làm hằng ngày đứng đầu, "Mọi mục" là chỉ mục đầy đủ.
// Khác /admin (menu dọc bên trái, để quản trị): /me đọc như một trang web bình thường.

const TABS = [
  { href: ME, label: 'Today' },
  { href: `${ME}/journal`, label: 'Journal' },
  { href: `${ME}/habit-log`, label: 'Habits' },
  { href: `${ME}/goals`, label: 'Goals' },
  { href: `${ME}/masters`, label: "Master's" },
  { href: `${ME}/all`, label: 'Everything' },
]

export function MeNav() {
  return (
    <Suspense fallback={<Tabs pathname={null} />}>
      <Current />
    </Suspense>
  )
}

function Current() {
  return <Tabs pathname={usePathname()} />
}

function Tabs({ pathname }: { pathname: string | null }) {
  const current = (href: string) => pathname !== null && (href === ME ? pathname === ME : pathname === href || pathname.startsWith(`${href}/`))
  return (
    <nav aria-label="My notebook" className="-mx-1 flex items-center gap-1 overflow-x-auto border-b border-border">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href as Route}
          aria-current={current(t.href) ? 'page' : undefined}
          className="relative shrink-0 px-3 py-3 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3 aria-[current=page]:after:bottom-0 aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-brand"
        >
          {t.label}
        </Link>
      ))}
      <Link href={'/admin' as Route} className="ml-auto shrink-0 px-3 py-3 text-sm whitespace-nowrap text-muted-foreground hover:text-foreground">
        Manage public site
      </Link>
    </nav>
  )
}
