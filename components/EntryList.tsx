'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { useId, useMemo, useState } from 'react'
import { Badge } from '@/components/Badge'

// Danh sách dạng mục lục: mỗi mục một hàng kẻ mảnh, tiêu đề bên trái, tóm tắt ở giữa, ngày ở mép phải.
// Cả hàng bấm được (link kéo giãn phủ hàng) và sáng lên một bậc khi trỏ chuột.
// Dữ liệu render sẵn ở server; lọc chỉ ẩn/hiện.

export type ListFlag = 'private' | 'draft' | 'off'

export type ListItem = {
  id: string
  href: string
  title: string
  date: string | null
  year: string | null
  tags: string[]
  facets: Record<string, string>
  /** Các mẩu tóm tắt (hiển thị tách nhau, không nối bằng dấu chấm giữa). */
  summary: string[]
  /** Chỉ dùng trong admin. */
  flags?: ListFlag[]
}

export type FacetDef = { name: string; label: string; options: { value: string; label: string }[] }

const FLAG_LABEL: Record<ListFlag, { text: string; tone: 'private' | 'draft' | 'neutral' }> = {
  private: { text: 'riêng tư', tone: 'private' },
  draft: { text: 'nháp', tone: 'draft' },
  off: { text: 'khu vực đang tắt', tone: 'neutral' },
}

export function EntryList({
  items,
  facets,
  headingLevel = 2,
  countInHead = false,
}: {
  items: ListItem[]
  facets: FacetDef[]
  headingLevel?: 2 | 3
  /** Đầu trang đã hiện tổng số mục: bộ lọc chỉ báo số khi đang lọc. */
  countInHead?: boolean
}) {
  const uid = useId()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Record<string, string>>({})
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter(Boolean))].sort().reverse() as string[], [items])
  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags))].sort(), [items])
  const allFacets: FacetDef[] = [
    ...facets,
    ...(years.length > 1 ? [{ name: '__year', label: 'Năm', options: years.map((y) => ({ value: y, label: y })) }] : []),
    ...(tags.length > 0 ? [{ name: '__tag', label: 'Tag', options: tags.map((t) => ({ value: t, label: `#${t}` })) }] : []),
  ]

  const needle = q.trim().toLowerCase()
  const shown = items.filter((i) => {
    for (const [k, v] of Object.entries(sel)) {
      if (!v) continue
      if (k === '__year' ? i.year !== v : k === '__tag' ? !i.tags.includes(v) : i.facets[k] !== v) return false
    }
    return !needle || `${i.title} ${i.summary.join(' ')}`.toLowerCase().includes(needle)
  })
  const filtered = shown.length !== items.length

  return (
    <div className="grid gap-xl">
      {items.length > 1 && (
        <form role="search" className="flex flex-wrap items-end gap-x-md gap-y-md bg-paper-2 p-md" onSubmit={(e) => e.preventDefault()}>
          <div className="grid min-w-0 flex-[1_1_16rem] gap-2xs">
            <label className="text-sm text-ink-2" htmlFor={`${uid}-q`}>Tìm trong danh sách</label>
            <input placeholder="Lọc theo tiêu đề hoặc tóm tắt" className="min-h-12 w-full border border-muted bg-paper px-sm text-md text-ink placeholder:text-muted hover:border-ink-2 focus-visible:-outline-offset-1 disabled:cursor-not-allowed disabled:opacity-55" id={`${uid}-q`} name="q" type="search" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {allFacets.map((f) => (
            <div key={f.name} className="grid min-w-0 gap-2xs">
              <label className="text-sm text-ink-2" htmlFor={`${uid}-${f.name}`}>{f.label}</label>
              <select
                className="min-h-12 w-full border border-muted bg-paper px-sm text-md text-ink hover:border-ink-2 focus-visible:-outline-offset-1 disabled:cursor-not-allowed disabled:opacity-55"
                id={`${uid}-${f.name}`}
                name={f.name}
                value={sel[f.name] ?? ''}
                onChange={(e) => setSel((s) => ({ ...s, [f.name]: e.target.value }))}
              >
                <option value="">Tất cả</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
          <p className="tabular flex min-h-12 basis-full items-center text-sm whitespace-nowrap text-muted empty:sr-only sm:ml-auto sm:basis-auto" aria-live="polite">
            {filtered ? `${shown.length} trên ${items.length} mục` : countInHead ? '' : `${items.length} mục`}
          </p>
        </form>
      )}

      {shown.length === 0 ? (
        <p className="text-ink-2">
          Không có mục nào khớp bộ lọc.{' '}
          <button
            type="button"
            className="cursor-pointer text-ink underline decoration-rule-2 underline-offset-[0.2em] hover:decoration-accent"
            onClick={() => {
              setQ('')
              setSel({})
            }}
          >
            Bỏ lọc
          </button>
        </p>
      ) : (
        <ul className="-mx-md border-t border-rule-2">
          {shown.map((i) => (
            <li
              key={i.id}
              className="relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-(--gap-columns) gap-y-xs border-b border-rule px-md py-lg transition-colors duration-(--dur-short) ease-out has-[a:hover]:bg-paper-2 has-[a:focus-visible]:bg-paper-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_minmax(0,1fr)]"
            >
              <Heading className="face-item col-start-1 max-w-none text-title">
                {/* after: phủ cả hàng để bấm ở đâu cũng mở bài; badge và tóm tắt nằm dưới lớp này. */}
                <Link href={i.href as Route} className="text-ink no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus focus-visible:after:outline-solid">
                  {i.title}
                </Link>
              </Heading>
              <div className="col-span-full flex min-w-0 flex-wrap gap-x-md gap-y-xs lg:col-span-1 lg:col-start-2 lg:row-start-1">
                {i.flags && i.flags.length > 0 && (
                  <span className="inline-flex flex-wrap gap-2xs">
                    {i.flags.map((f) => (
                      <Badge key={f} tone={FLAG_LABEL[f].tone}>
                        {FLAG_LABEL[f].text}
                      </Badge>
                    ))}
                  </span>
                )}
                {i.summary.length > 0 && (
                  <ul className="flex flex-wrap gap-x-lg gap-y-2xs text-muted">
                    {i.summary.map((s, n) => (
                      <li key={n} className="first:text-ink-2">
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {i.date && (
                <time className="col-start-2 row-start-1 justify-self-end text-sm whitespace-nowrap text-muted tabular lg:col-start-3" dateTime={i.date}>
                  {i.date}
                </time>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
