'use client'

import Link from 'next/link'
import type { Route } from 'next'
import { useId, useMemo, useState } from 'react'

// Danh sách có bộ lọc phía client. Dữ liệu được render sẵn ở server (HTML có đủ nội dung);
// lọc chỉ ẩn/hiện, không gọi thêm API.

export type ListItem = {
  id: string
  href: string
  title: string
  date: string | null
  year: string | null
  tags: string[]
  facets: Record<string, string>
  summary: string
  /** Chỉ dùng trong admin. */
  flag?: string
}

export type FacetDef = { name: string; label: string; options: { value: string; label: string }[] }

export function EntryList({ items, facets }: { items: ListItem[]; facets: FacetDef[] }) {
  const uid = useId()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Record<string, string>>({})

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
    return !needle || `${i.title} ${i.summary}`.toLowerCase().includes(needle)
  })

  return (
    <>
      {items.length > 1 && (
        <form role="search" className="filters" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor={`${uid}-q`}>Tìm</label>
          <input id={`${uid}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)} />
          {allFacets.map((f) => (
            <span key={f.name}>
              <label htmlFor={`${uid}-${f.name}`}>{f.label}</label>
              <select
                id={`${uid}-${f.name}`}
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
            </span>
          ))}
        </form>
      )}
      <p className="muted" aria-live="polite">
        {shown.length === items.length ? `${items.length} mục` : `${shown.length} / ${items.length} mục`}
      </p>
      <ul className="entry-list">
        {shown.map((i) => (
          <li key={i.id}>
            <Link href={i.href as Route}>{i.title}</Link>
            {i.flag && <span className="muted"> {i.flag}</span>}
            {(i.summary || i.date) && (
              <div className="muted">
                {[i.date, i.summary].filter(Boolean).join(' · ')}
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
