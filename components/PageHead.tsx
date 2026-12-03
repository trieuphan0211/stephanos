import Link from 'next/link'
import type { Route } from 'next'

export type Crumb = { label: string; href?: string }

/**
 * Đầu trang nội dung: đường dẫn vị trí, tiêu đề Mona rộng nét 300, câu dẫn serif.
 * `count` (tuỳ chọn) hiện bên phải như một con số lớn (số mục thật của trang); `aside` là chữ nhỏ (vd ngày).
 */
export function PageHead({
  crumbs = [],
  title,
  standfirst,
  aside,
  count,
}: {
  crumbs?: Crumb[]
  title: React.ReactNode
  standfirst?: React.ReactNode
  aside?: React.ReactNode
  count?: { value: number; unit: string }
}) {
  return (
    <header className="settle mb-xl grid grid-cols-1 items-end gap-x-(--gap-columns) gap-y-md lg:grid-cols-[minmax(0,9fr)_minmax(0,3fr)]">
      {crumbs.length > 0 && (
        <nav aria-label="Vị trí" className="lg:col-span-2">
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
      <div className="grid min-w-0 gap-md">
        <h1 className="max-w-[22ch]">{title}</h1>
        {standfirst && <p className="standfirst">{standfirst}</p>}
      </div>
      {(count || aside) && (
        <div className="flex items-baseline gap-sm lg:justify-self-end">
          {count && (
            <>
              <span className="face-display tabular text-display-s leading-none text-ink">{count.value}</span>
              <span className="text-muted">{count.unit}</span>
            </>
          )}
          {aside && <div className="tabular text-muted">{aside}</div>}
        </div>
      )}
    </header>
  )
}
