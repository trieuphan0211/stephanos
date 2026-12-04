'use client'

import { SearchIcon } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import {
  BadgesView,
  Flags,
  GoalsView,
  IndexView,
  LinksView,
  MagazineView,
  ProgressView,
  QuotesView,
  ShelfView,
  StretchedLink,
  TableView,
} from '@/components/list-views'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Danh sách entry có bộ lọc. Dữ liệu render sẵn ở server; lọc phía client chỉ ẩn/hiện.
// Hai kiểu hiển thị:
//   - "cards": lưới card (papers, dự án, sách...), cả card bấm được.
//   - "rows": hàng kẻ mảnh (các collection còn lại, admin), cả hàng bấm được.

export type ListFlag = 'private' | 'draft' | 'off'

export type ListItem = {
  id: string
  slug: string
  /** null: collection không có trang chi tiết (danh sách đã hiện đủ). */
  href: string | null
  title: string
  date: string | null
  year: string | null
  tags: string[]
  facets: Record<string, string>
  /** Trường dạng mảng dùng làm bộ lọc (vd topics của papers): khớp khi mảng chứa giá trị đã chọn. */
  lists?: Record<string, string[]>
  /** Các mẩu tóm tắt (hiển thị tách nhau, không nối bằng dấu chấm giữa). Mẩu đầu là dòng mô tả. */
  summary: string[]
  /** Nhãn trạng thái ngắn (vd "Đang làm"), nếu collection có. */
  badge?: string
  /** Nhóm (kệ sách theo trạng thái, khái niệm theo lĩnh vực...). */
  group?: string
  /** Tiến độ 0–100 (học tập, mục tiêu). */
  progress?: number
  /** Kết quả then chốt của mục tiêu. */
  parts?: { text: string; progress: number }[]
  /** Link ngoài (bookmark, link xác minh chứng chỉ). */
  url?: string
  /** Trường phụ cho kiểu hiển thị (tác giả, nơi công bố, tên miền...). */
  meta?: Record<string, string>
  /** Chỉ dùng trong admin. */
  flags?: ListFlag[]
}

export type FacetDef = { name: string; label: string; options: { value: string; label: string }[]; multi?: boolean }
export type ListView = 'cards' | 'rows' | 'table' | 'index' | 'progress' | 'magazine' | 'shelf' | 'goals' | 'links' | 'quotes' | 'badges'

/** Kiểu hiển thị riêng theo chức năng; 'cards' và 'rows' là hai kiểu chung ở cuối file. */
const VIEWS: Partial<Record<ListView, (p: { items: ListItem[]; Heading: 'h2' | 'h3' }) => React.ReactNode>> = {
  table: TableView,
  index: IndexView,
  progress: ProgressView,
  magazine: MagazineView,
  shelf: ShelfView,
  goals: GoalsView,
  links: LinksView,
  quotes: QuotesView,
  badges: BadgesView,
}

/** Giá trị "tất cả" của Select (Radix không cho value rỗng). */
const ALL = '__all'

export function EntryList({
  items,
  facets,
  headingLevel = 2,
  countInHead = false,
  view = 'rows',
}: {
  items: ListItem[]
  facets: FacetDef[]
  headingLevel?: 2 | 3
  /** Đầu trang đã hiện tổng số mục: bộ lọc chỉ báo số khi đang lọc. */
  countInHead?: boolean
  view?: ListView
}) {
  const uid = useId()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<Record<string, string>>({})
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter(Boolean))].sort().reverse() as string[], [items])
  const tags = useMemo(() => [...new Set(items.flatMap((i) => i.tags))].sort(), [items])
  const allFacets: FacetDef[] = [
    ...facets,
    ...(years.length > 1 ? [{ name: '__year', label: 'Year', options: years.map((y) => ({ value: y, label: y })) }] : []),
    ...(tags.length > 0 ? [{ name: '__tag', label: 'Tag', options: tags.map((t) => ({ value: t, label: `#${t}` })) }] : []),
  ]

  const needle = q.trim().toLowerCase()
  const shown = items.filter((i) => {
    for (const [k, v] of Object.entries(sel)) {
      if (!v || v === ALL) continue
      const multi = allFacets.find((f) => f.name === k)?.multi
      if (k === '__year' ? i.year !== v : k === '__tag' ? !i.tags.includes(v) : multi ? !i.lists?.[k]?.includes(v) : i.facets[k] !== v) return false
    }
    return !needle || `${i.title} ${i.summary.join(' ')}`.toLowerCase().includes(needle)
  })
  const filtered = shown.length !== items.length
  const reset = () => {
    setQ('')
    setSel({})
  }

  return (
    <div className="grid gap-6">
      {items.length > 1 && (
        <form role="search" className="flex flex-wrap items-end gap-3" onSubmit={(e) => e.preventDefault()}>
          <div className="grid min-w-0 flex-[1_1_18rem] gap-1.5">
            <label className="text-xs font-medium text-muted-foreground" htmlFor={`${uid}-q`}>
              Search this list
            </label>
            <div className="relative">
              <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id={`${uid}-q`}
                name="q"
                type="search"
                autoComplete="off"
                placeholder="Filter by title or summary"
                className="h-10 pl-9"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>
          {allFacets.map((f) => (
            <div key={f.name} className="grid min-w-0 gap-1.5">
              <label className="text-xs font-medium text-muted-foreground" id={`${uid}-${f.name}-l`}>
                {f.label}
              </label>
              <Select value={sel[f.name] ?? ALL} onValueChange={(v) => setSel((s) => ({ ...s, [f.name]: v }))}>
                <SelectTrigger aria-labelledby={`${uid}-${f.name}-l`} className="h-10 min-w-36 data-[size=default]:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>All</SelectItem>
                  {f.options.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ))}
          <p
            className="flex h-10 items-center text-sm whitespace-nowrap text-muted-foreground tabular-nums empty:sr-only sm:ml-auto"
            aria-live="polite"
          >
            {filtered ? `${shown.length} of ${items.length} items` : countInHead ? '' : `${items.length} items`}
          </p>
        </form>
      )}

      {shown.length === 0 ? (
        <div className="grid justify-items-start gap-3 rounded-xl border border-dashed border-border p-8">
          <p className="text-foreground">Nothing matches these filters.</p>
          <Button type="button" variant="outline" onClick={reset}>
            Clear filters
          </Button>
        </div>
      ) : VIEWS[view] ? (
        (() => {
          const View = VIEWS[view]!
          return <View items={shown} Heading={Heading} />
        })()
      ) : view === 'cards' ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((i) => (
            <li key={i.id} id={i.slug} className="scroll-mt-24">
              <EntryCard item={i} Heading={Heading} />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="-mx-3 grid">
          {shown.map((i) => (
            <li key={i.id} id={i.slug} className="scroll-mt-24">
              <EntryRow item={i} Heading={Heading} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function EntryCard({ item: i, Heading }: { item: ListItem; Heading: 'h2' | 'h3' }) {
  const [lead, ...rest] = i.summary
  return (
    <Card className="group relative h-full gap-4 transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg hover:shadow-umbra/10 hover:ring-brand/40 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring">
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between gap-3">
          {i.badge ? <Badge variant="secondary">{i.badge}</Badge> : <span />}
          {i.date && (
            <time className="shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums" dateTime={i.date}>
              {i.date}
            </time>
          )}
        </div>
        <CardTitle className="text-lg leading-snug font-semibold">
          <Heading className="text-[length:inherit] leading-[inherit] tracking-normal">
            <StretchedLink href={i.href}>{i.title}</StretchedLink>
          </Heading>
        </CardTitle>
        <Flags flags={i.flags} />
      </CardHeader>
      {(lead || rest.length > 0) && (
        <CardContent className="grid gap-2 text-sm">
          {lead && <p className="line-clamp-2 text-foreground-2">{lead}</p>}
          {rest.length > 0 && (
            <ul className="flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground">
              {rest.map((s, n) => (
                <li key={n}>{s}</li>
              ))}
            </ul>
          )}
        </CardContent>
      )}
      {i.tags.length > 0 && (
        <CardFooter className="mt-auto flex-wrap gap-1.5 border-0 bg-transparent pt-0">
          {i.tags.slice(0, 4).map((t) => (
            <Badge key={t} variant="outline" className="font-normal text-muted-foreground">
              #{t}
            </Badge>
          ))}
        </CardFooter>
      )}
    </Card>
  )
}

function EntryRow({ item: i, Heading }: { item: ListItem; Heading: 'h2' | 'h3' }) {
  return (
    <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 gap-y-1.5 border-b border-border px-3 py-4 transition-colors duration-200 has-[a:hover]:bg-muted/60 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_auto]">
      <Heading className="col-start-1 text-base leading-snug font-semibold tracking-normal">
        <StretchedLink href={i.href}>{i.title}</StretchedLink>
      </Heading>
      <div className="col-span-full flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm lg:col-span-1 lg:col-start-2 lg:row-start-1">
        <Flags flags={i.flags} />
        {i.badge && <Badge variant="secondary">{i.badge}</Badge>}
        {i.summary.length > 0 && (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
            {i.summary.map((s, n) => (
              <li key={n} className="first:text-foreground-2">
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>
      {i.date && (
        <time
          className="col-start-2 row-start-1 justify-self-end text-xs whitespace-nowrap text-muted-foreground tabular-nums lg:col-start-3"
          dateTime={i.date}
        >
          {i.date}
        </time>
      )}
    </div>
  )
}
