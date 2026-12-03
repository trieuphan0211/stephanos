import Link from 'next/link'
import type { Route } from 'next'

export type Crumb = { label: string; href?: string }

/**
 * Đầu trang nội dung: đường dẫn vị trí (breadcrumb), kẻ mực đậm, tiêu đề hẹp, câu dẫn serif.
 * `aside` đặt bên phải tiêu đề (vd ngày, số mục).
 */
export function PageHead({
  crumbs = [],
  title,
  standfirst,
  aside,
}: {
  crumbs?: Crumb[]
  title: React.ReactNode
  standfirst?: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <header className="mb-2xl grid gap-md">
      {crumbs.length > 0 && (
        <nav aria-label="Vị trí">
          {/* Dấu "/" phân cấp đặt bằng CSS (before:) để trình đọc màn hình không đọc. */}
          <ol className="flex flex-wrap gap-x-xs gap-y-2xs text-sm text-muted">
            {crumbs.map((c) => (
              <li key={c.label} className="[&+&]:before:mr-xs [&+&]:before:text-rule-2 [&+&]:before:content-['/']">
                {c.href ? (
                  <Link href={c.href as Route} className="text-ink-2">
                    {c.label}
                  </Link>
                ) : (
                  <span>{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-xl gap-y-sm border-t-4 border-ink pt-lg">
        <h1 className="max-w-[22ch]">{title}</h1>
        {aside && <div className="face-label tabular text-muted">{aside}</div>}
      </div>
      {standfirst && <p className="standfirst">{standfirst}</p>}
    </header>
  )
}
