import Link from 'next/link'
import type { Route } from 'next'
import { ContentsMenu } from '@/components/ContentsMenu'
import { SectionNav } from '@/components/SectionNav'
import { Wordmark } from '@/components/Wordmark'
import { navFor, SECTIONS } from '@/lib/sections'

/** Lối tắt trên thanh đầu trang (chỉ hiện nếu khu vực của nó đang công khai). */
const SHORTCUTS = ['/projects', '/papers', '/blog', '/about']

/** Đầu trang công khai: logo bên trái, lối tắt + "Mục lục" bên phải, kẻ mực đậm phía dưới. */
export function SiteHeader() {
  const nav = navFor('public')
  const items = SECTIONS.flatMap((s) => nav[s])
  const shortcuts = SHORTCUTS.map((href) => items.find((i) => i.href === href)).filter((i) => i !== undefined)
  return (
    <header className="relative z-(--z-dropdown) border-b-4 border-ink bg-paper">
      <div className="container-page flex min-h-16 items-center justify-between gap-lg lg:min-h-[72px]">
        <Wordmark />
        <div className="flex items-center gap-xl">
          {shortcuts.length > 0 && (
            <nav aria-label="Lối tắt" className="hidden lg:block">
              <ul className="flex gap-lg">
                {shortcuts.map((i) => (
                  <li key={i.href}>
                    <Link
                      href={i.href as Route}
                      className="no-underline-link text-md whitespace-nowrap text-ink focus-visible:outline-offset-4"
                    >
                      {i.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <ContentsMenu>
            <SectionNav viewer="public" />
          </ContentsMenu>
        </div>
      </div>
    </header>
  )
}
