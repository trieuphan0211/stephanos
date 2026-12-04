'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { MenuIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { NavGroup } from './types'

/** Menu mobile: nút mở một tấm trượt từ phải, liệt kê ba khu vực. Bấm một mục thì tấm tự đóng. */
export function MobileNav({ groups }: { groups: NavGroup[] }) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(22rem,90vw)] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
          <SheetDescription>The three parts of the Stephanos notebook.</SheetDescription>
        </SheetHeader>
        <nav aria-label="Menu" className="grid gap-6 px-4 pb-8">
          {groups.map((g) => (
            <div key={g.key} className="grid gap-1">
              <p className="px-2 text-xs font-medium text-muted-foreground">{g.label}</p>
              <ul className="grid">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <SheetClose asChild>
                      <Link
                        href={l.href as Route}
                        className="block rounded-md px-2 py-2 text-sm text-foreground no-underline transition-colors hover:bg-muted"
                      >
                        {l.label}
                      </Link>
                    </SheetClose>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
