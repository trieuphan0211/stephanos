'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { usePathname } from 'next/navigation'
import { LockIcon, PanelLeftIcon } from 'lucide-react'
import { Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

export type AdminNavGroup = { label: string; items: { href: string; label: string; private?: boolean }[] }

/**
 * Điều hướng admin: mục đang mở có aria-current, nền nhạt và vạch ngọc bên trái.
 * usePathname() phải nằm trong Suspense (Cache Components); lúc chờ thì hiện menu chưa đánh dấu.
 */
export function AdminNav({ groups, onPick }: { groups: AdminNavGroup[]; onPick?: boolean }) {
  return (
    <Suspense fallback={<NavList groups={groups} pathname={null} closeOnPick={onPick} />}>
      <CurrentNav groups={groups} closeOnPick={onPick} />
    </Suspense>
  )
}

function CurrentNav({ groups, closeOnPick }: { groups: AdminNavGroup[]; closeOnPick?: boolean }) {
  return <NavList groups={groups} pathname={usePathname()} closeOnPick={closeOnPick} />
}

function NavList({ groups, pathname, closeOnPick }: { groups: AdminNavGroup[]; pathname: string | null; closeOnPick?: boolean }) {
  const isCurrent = (href: string) =>
    pathname !== null && (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`))
  return (
    <nav aria-label="Quản trị" className="grid gap-5">
      {groups.map((g) => (
        <div key={g.label} className="grid gap-1">
          <p className="px-3 text-xs font-medium text-muted-foreground">{g.label}</p>
          <ul className="grid gap-0.5">
            {g.items.map((i) => {
              const link = (
                <Link
                  href={i.href as Route}
                  data-slot="admin-nav-link"
                  aria-current={isCurrent(i.href) ? 'page' : undefined}
                  className="relative flex h-9 items-center justify-between gap-2 rounded-md px-3 text-sm text-foreground-2 transition-colors hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:before:absolute aria-[current=page]:before:inset-y-2 aria-[current=page]:before:left-0 aria-[current=page]:before:w-0.5 aria-[current=page]:before:rounded-full aria-[current=page]:before:bg-brand"
                >
                  <span className="min-w-0 truncate">{i.label}</span>
                  {i.private && <LockIcon role="img" aria-label="riêng tư" className="size-3.5 shrink-0 text-muted-foreground" />}
                </Link>
              )
              return <li key={i.href}>{closeOnPick ? <SheetClose asChild>{link}</SheetClose> : link}</li>
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

/** Màn hình nhỏ: menu quản trị trong Sheet trượt từ trái. */
export function AdminMobileNav({ groups, footer }: { groups: AdminNavGroup[]; footer?: React.ReactNode }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10 lg:hidden">
          <PanelLeftIcon aria-hidden="true" />
          Menu quản trị
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Quản trị</SheetTitle>
        </SheetHeader>
        <div className="grid gap-6 px-2 pb-6">
          <AdminNav groups={groups} onPick />
          {footer}
        </div>
      </SheetContent>
    </Sheet>
  )
}
