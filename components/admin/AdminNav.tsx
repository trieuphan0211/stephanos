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
type NavProps = { groups: AdminNavGroup[]; closeOnPick?: boolean; root: string; label: string }

/** Dùng chung cho /admin và /me: `root` là trang gốc (chỉ sáng khi đúng nó), `label` là tên vùng điều hướng. */
export function AdminNav({
  groups,
  onPick,
  root = '/admin',
  label = 'Quản trị',
}: {
  groups: AdminNavGroup[]
  onPick?: boolean
  root?: string
  label?: string
}) {
  const props = { groups, closeOnPick: onPick, root, label }
  return (
    <Suspense fallback={<NavList {...props} pathname={null} />}>
      <CurrentNav {...props} />
    </Suspense>
  )
}

function CurrentNav(props: NavProps) {
  return <NavList {...props} pathname={usePathname()} />
}

function NavList({ groups, pathname, closeOnPick, root, label }: NavProps & { pathname: string | null }) {
  const isCurrent = (href: string) => pathname !== null && (href === root ? pathname === root : pathname === href || pathname.startsWith(`${href}/`))
  return (
    <nav aria-label={label} className="grid gap-5">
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
export function AdminMobileNav({
  groups,
  footer,
  root = '/admin',
  label = 'Quản trị',
}: {
  groups: AdminNavGroup[]
  footer?: React.ReactNode
  root?: string
  label?: string
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-10 lg:hidden">
          <PanelLeftIcon aria-hidden="true" />
          Menu {label.toLowerCase()}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-0 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{label}</SheetTitle>
        </SheetHeader>
        <div className="grid gap-6 px-2 pb-6">
          <AdminNav groups={groups} onPick root={root} label={label} />
          {footer}
        </div>
      </SheetContent>
    </Sheet>
  )
}
