import Link from 'next/link'
import type { Route } from 'next'
import { Mark } from '@/components/Mark'
import { publicNavGroups } from '@/components/SiteHeader'

/** Cuối trang: logo + ý nghĩa cái tên bên trái, các cột liên kết theo khu vực (chỉ mục công khai). */
export async function SiteFooter() {
  const groups = await publicNavGroups()
  return (
    <footer className="mt-auto border-t border-border bg-card/40">
      <div className="container-page grid gap-10 py-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div className="grid content-start justify-items-start gap-3">
          <Mark size={44} className="text-foreground" />
          <p className="text-base font-semibold tracking-tight text-foreground">Stephanos</p>
          <p className="max-w-[34ch] text-sm text-muted-foreground">
            Tiếng Hy Lạp là vòng nguyệt quế. Sổ tay học thuật và đời sống của Phan Ngọc Triệu.
          </p>
        </div>
        <nav aria-label="Liên kết cuối trang" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {groups.map((g) => (
            <div key={g.key} className="grid content-start gap-3">
              <p className="text-sm font-medium text-foreground">{g.label}</p>
              <ul className="grid gap-1">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href as Route}
                      data-slot="footer-link"
                      className="inline-block py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-muted-foreground">
          <span>Phan Ngọc Triệu</span>
          <Link href={'/tags' as Route} data-slot="footer-link" className="inline-block py-1 transition-colors hover:text-foreground">
            Tất cả tag
          </Link>
        </div>
      </div>
    </footer>
  )
}
