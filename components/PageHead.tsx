import Link from 'next/link'
import type { Route } from 'next'
import { Fragment } from 'react'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export type Crumb = { label: string; href?: string }

/**
 * Đầu trang nội dung: đường dẫn vị trí, tiêu đề, câu dẫn.
 * `count` (tuỳ chọn) hiện số mục thật bên phải; `aside` là chữ nhỏ (vd ngày).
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
    <header className="mb-10 grid gap-5">
      {crumbs.length > 0 && (
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((c, n) => (
              <Fragment key={c.label}>
                {n > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem>
                  {c.href ? (
                    <BreadcrumbLink asChild>
                      <Link href={c.href as Route}>{c.label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="text-muted-foreground">{c.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="grid min-w-0 gap-3">
          <h1 className="max-w-[24ch] text-4xl sm:text-5xl">{title}</h1>
          {standfirst && <p className="max-w-[60ch] text-lead text-muted-foreground">{standfirst}</p>}
        </div>
        {(count || aside) && (
          <div className="flex items-baseline gap-2 rounded-xl border border-border bg-card px-4 py-2">
            {count && (
              <>
                <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">{count.value}</span>
                <span className="text-sm text-muted-foreground">{count.unit}</span>
              </>
            )}
            {aside && <div className="text-sm text-muted-foreground tabular-nums">{aside}</div>}
          </div>
        )}
      </div>
    </header>
  )
}
