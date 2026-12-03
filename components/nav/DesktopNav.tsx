'use client'

import Link from 'next/link'
import type { Route } from 'next'
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '@/components/ui/navigation-menu'
import type { NavGroup } from './types'

/** Menu desktop: mỗi khu vực một nút thả xuống, mỗi mục có tên và một dòng mô tả. */
export function DesktopNav({ groups }: { groups: NavGroup[] }) {
  return (
    <NavigationMenu viewport={false} className="hidden lg:flex">
      <NavigationMenuList>
        {groups.map((g) => (
          <NavigationMenuItem key={g.key}>
            <NavigationMenuTrigger className="bg-transparent">{g.label}</NavigationMenuTrigger>
            {/* Menu nằm sát mép phải đầu trang: neo panel theo mép PHẢI của nút để nó mở vào trong, không tràn khỏi màn hình. */}
            <NavigationMenuContent className="right-0 left-auto">
              <ul className={`grid gap-1 p-1 ${g.links.length > 4 ? 'w-[560px] grid-cols-2' : 'w-[320px]'}`}>
                {g.links.map((l) => (
                  <li key={l.href}>
                    <NavigationMenuLink asChild>
                      <Link href={l.href as Route} className="grid gap-0.5 rounded-md p-3">
                        <span className="text-sm font-medium text-foreground">{l.label}</span>
                        {l.desc && <span className="line-clamp-2 text-xs leading-snug text-muted-foreground">{l.desc}</span>}
                      </Link>
                    </NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
